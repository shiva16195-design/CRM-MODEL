import type {
  AIAgent,
  AnalyticsData,
  AppNotification,
  Call,
  Campaign,
  CRMConnection,
  Customer,
  FollowUp,
  Intent,
  LeadStatus,
  Sentiment,
  TeamMember,
  TranscriptLine,
} from '@/types';

// ------------------------------------------------------------------
// Deterministic pseudo-random helpers so the demo data is stable
// across reloads (no Math.random flicker) but still looks organic.
// ------------------------------------------------------------------
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
const rand = seeded(42);
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}
function pickN<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  }
  return out;
}
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}
function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

const firstNames = [
  'Arun', 'Priya', 'Karthik', 'Divya', 'Rahul', 'Sneha', 'Vijay', 'Meera',
  'Sanjay', 'Anjali', 'Rohit', 'Kavya', 'Suresh', 'Pooja', 'Manoj', 'Deepa',
  'Ashwin', 'Nithya', 'Ganesh', 'Lakshmi', 'Vikram', 'Swathi', 'Naveen', 'Ramya',
];
const lastNames = [
  'Kumar', 'Sharma', 'Iyer', 'Reddy', 'Nair', 'Menon', 'Rao', 'Pillai',
  'Gupta', 'Verma', 'Krishnan', 'Subramanian',
];
const companies = [
  'Bluepeak Retail', 'Northwind Logistics', 'Vertex Financial', 'Coral Health Systems',
  'Solstice Manufacturing', 'Ironleaf Consulting', 'Harbor Digital', 'Amberstone Realty',
  'Fernbridge Insurance', 'Cedarline Motors', 'Nimbus Cloud Co', 'Pinegate Hospitality',
  'Lumen Energy', 'Sterling Capital', 'Quartz Education',
];
const cities = ['Chennai', 'Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Delhi NCR', 'Coimbatore', 'Kochi'];

const leadStatuses: LeadStatus[] = ['New', 'Contacted', 'Interested', 'Qualified', 'Not Interested', 'Converted', 'Follow-up'];
const intents: Intent[] = ['Interested', 'Not Interested', 'Pricing', 'Support', 'Callback', 'Appointment', 'Unknown'];
const sentiments: Sentiment[] = ['Positive', 'Neutral', 'Negative'];
const sources: Customer['source'][] = ['HubSpot', 'Salesforce', 'Zoho', 'Manual Import', 'Manual'];

// ------------------------------------------------------------------
// AI Agents
// ------------------------------------------------------------------
export const agents: AIAgent[] = [
  {
    id: 'agent-1',
    name: 'Ava — Sales Qualifier',
    type: 'Sales Agent',
    description: 'Qualifies inbound and outbound leads and books product demos.',
    goal: 'Qualify leads and schedule product demos.',
    status: 'Active',
    tone: 'Friendly',
    customInstructions: 'Always confirm the customer\u2019s budget range before offering a demo slot.',
    conversationRules: [
      'Do not make false claims',
      'Do not disclose internal information',
      'Do not offer unauthorized discounts',
      'Transfer complex issues to a human',
      'Respect customer requests to stop calling',
    ],
    knowledgeBase: 'VoiceCRM AI Starter plan begins at ₹4,999/mo. Enterprise pricing is custom and handled by sales.',
    languages: ['English', 'Tamil', 'Hindi'],
    permissions: ['Read customer information', 'Update CRM', 'Create notes', 'Schedule meetings', 'Schedule follow-ups'],
    voiceSettings: { provider: 'Provider A (placeholder)', voice: 'Aditi — Warm Female', language: 'English', speed: 1.0, tone: 'Friendly' },
    callsHandled: 1842,
    successRate: 68,
    createdAt: daysAgo(120),
  },
  {
    id: 'agent-2',
    name: 'Neo — Support Concierge',
    type: 'Customer Support Agent',
    description: 'Handles first-line support queries and triages escalations.',
    goal: 'Resolve common support questions and escalate the rest to a human agent.',
    status: 'Active',
    tone: 'Helpful',
    conversationRules: [
      'Do not make false claims',
      'Do not disclose internal information',
      'Transfer complex issues to a human',
      'Respect customer requests to stop calling',
    ],
    knowledgeBase: 'Standard SLA is 24 hours for support tickets. Refunds require manager approval.',
    languages: ['English', 'Hindi', 'Telugu'],
    permissions: ['Read customer information', 'Create notes', 'Create tasks', 'Transfer to human'],
    voiceSettings: { provider: 'Provider A (placeholder)', voice: 'Rohan — Calm Male', language: 'English', speed: 0.95, tone: 'Helpful' },
    callsHandled: 963,
    successRate: 74,
    createdAt: daysAgo(95),
  },
  {
    id: 'agent-3',
    name: 'Pixel — Payment Reminder',
    type: 'Payment Reminder Agent',
    description: 'Reaches out to customers with upcoming or overdue payments.',
    goal: 'Remind customers of due payments and collect confirmation of intent to pay.',
    status: 'Active',
    tone: 'Professional',
    conversationRules: [
      'Do not make false claims',
      'Do not disclose internal information',
      'Do not offer unauthorized discounts',
      'Respect customer requests to stop calling',
    ],
    knowledgeBase: 'Late fee applies after 15 days past due. Payment links are sent via SMS after the call.',
    languages: ['English', 'Tamil'],
    permissions: ['Read customer information', 'Update CRM', 'Create tasks'],
    voiceSettings: { provider: 'Provider B (placeholder)', voice: 'Meera — Neutral Female', language: 'English', speed: 1.05, tone: 'Professional' },
    callsHandled: 2210,
    successRate: 81,
    createdAt: daysAgo(150),
  },
  {
    id: 'agent-4',
    name: 'Sol — Appointment Setter',
    type: 'Appointment Agent',
    description: 'Books, confirms, and reschedules customer appointments.',
    goal: 'Confirm appointment slots and reduce no-show rates.',
    status: 'Paused',
    tone: 'Concise',
    conversationRules: [
      'Do not make false claims',
      'Transfer complex issues to a human',
      'Respect customer requests to stop calling',
    ],
    languages: ['English', 'Kannada'],
    permissions: ['Read customer information', 'Schedule meetings', 'Update CRM'],
    voiceSettings: { provider: 'Provider A (placeholder)', voice: 'Arjun — Brisk Male', language: 'English', speed: 1.1, tone: 'Concise' },
    callsHandled: 540,
    successRate: 59,
    createdAt: daysAgo(60),
  },
  {
    id: 'agent-5',
    name: 'Iris — Feedback Collector',
    type: 'Feedback Agent',
    description: 'Runs short post-purchase feedback and CSAT calls.',
    goal: 'Collect structured feedback and flag detractors for follow-up.',
    status: 'Draft',
    tone: 'Friendly',
    conversationRules: [
      'Do not make false claims',
      'Respect customer requests to stop calling',
    ],
    languages: ['English', 'Malayalam'],
    permissions: ['Read customer information', 'Create notes'],
    voiceSettings: { provider: 'Provider B (placeholder)', voice: 'Divya — Bright Female', language: 'English', speed: 1.0, tone: 'Friendly' },
    callsHandled: 0,
    successRate: 0,
    createdAt: daysAgo(6),
  },
];

// ------------------------------------------------------------------
// Campaigns
// ------------------------------------------------------------------
export const campaigns: Campaign[] = [
  {
    id: 'camp-1',
    name: 'Product Renewal Campaign',
    description: 'Outreach to customers whose annual plan renews within 30 days.',
    agentId: 'agent-1',
    agentName: 'Ava — Sales Qualifier',
    status: 'Running',
    targetLeadIds: [],
    targetLeadCount: 1200,
    callsCompleted: 842,
    callsRemaining: 358,
    successRate: 71,
    interested: 412,
    notInterested: 158,
    followUps: 96,
    humanTransfers: 34,
    schedule: { startDate: daysAgo(6), endDate: daysFromNow(4), startTime: '09:00', endTime: '18:00', maxConcurrentCalls: 12, timezone: 'Asia/Kolkata' },
    createdAt: daysAgo(9),
  },
  {
    id: 'camp-2',
    name: 'New Lead Outreach',
    description: 'First-touch calls for leads captured from the website in the last week.',
    agentId: 'agent-1',
    agentName: 'Ava — Sales Qualifier',
    status: 'Running',
    targetLeadIds: [],
    targetLeadCount: 640,
    callsCompleted: 388,
    callsRemaining: 252,
    successRate: 64,
    interested: 201,
    notInterested: 94,
    followUps: 58,
    humanTransfers: 12,
    schedule: { startDate: daysAgo(3), endDate: daysFromNow(2), startTime: '10:00', endTime: '19:00', maxConcurrentCalls: 8, timezone: 'Asia/Kolkata' },
    createdAt: daysAgo(4),
  },
  {
    id: 'camp-3',
    name: 'Customer Feedback Campaign',
    description: 'Post-onboarding CSAT calls for customers active 14+ days.',
    agentId: 'agent-5',
    agentName: 'Iris — Feedback Collector',
    status: 'Scheduled',
    targetLeadIds: [],
    targetLeadCount: 300,
    callsCompleted: 0,
    callsRemaining: 300,
    successRate: 0,
    interested: 0,
    notInterested: 0,
    followUps: 0,
    humanTransfers: 0,
    schedule: { startDate: daysFromNow(2), endDate: daysFromNow(9), startTime: '11:00', endTime: '17:00', maxConcurrentCalls: 6, timezone: 'Asia/Kolkata' },
    createdAt: daysAgo(1),
  },
  {
    id: 'camp-4',
    name: 'Payment Reminder Campaign',
    description: 'Reminders for invoices due within 5 days or 10 days overdue.',
    agentId: 'agent-3',
    agentName: 'Pixel — Payment Reminder',
    status: 'Paused',
    targetLeadIds: [],
    targetLeadCount: 480,
    callsCompleted: 260,
    callsRemaining: 220,
    successRate: 83,
    interested: 0,
    notInterested: 0,
    followUps: 40,
    humanTransfers: 6,
    schedule: { startDate: daysAgo(10), endDate: daysFromNow(1), startTime: '09:30', endTime: '20:00', maxConcurrentCalls: 15, timezone: 'Asia/Kolkata' },
    createdAt: daysAgo(12),
  },
  {
    id: 'camp-5',
    name: 'Demo No-Show Recovery',
    description: 'Re-engage leads who missed their scheduled product demo.',
    agentId: 'agent-4',
    agentName: 'Sol — Appointment Setter',
    status: 'Completed',
    targetLeadIds: [],
    targetLeadCount: 150,
    callsCompleted: 150,
    callsRemaining: 0,
    successRate: 55,
    interested: 62,
    notInterested: 41,
    followUps: 20,
    humanTransfers: 4,
    schedule: { startDate: daysAgo(20), endDate: daysAgo(13), startTime: '10:00', endTime: '18:00', maxConcurrentCalls: 5, timezone: 'Asia/Kolkata' },
    createdAt: daysAgo(21),
  },
];

// ------------------------------------------------------------------
// Customers
// ------------------------------------------------------------------
export const customers: Customer[] = Array.from({ length: 34 }).map((_, i) => {
  const name = `${pick(firstNames)} ${pick(lastNames)}`;
  const status = pick(leadStatuses);
  const campaign = pick(campaigns);
  const created = 5 + Math.floor(rand() * 60);
  const lastContacted = rand() > 0.15 ? daysAgo(Math.floor(rand() * 12)) : undefined;
  const nextFollowUp = rand() > 0.45 ? daysFromNow(Math.floor(rand() * 10) - 2) : undefined;
  const id = `cust-${i + 1}`;
  return {
    id,
    name,
    company: pick(companies),
    phone: `+91 9${Math.floor(100000000 + rand() * 899999999)}`.slice(0, 13),
    email: `${name.toLowerCase().replace(' ', '.')}@${pick(companies).toLowerCase().replace(/\s+/g, '')}.com`,
    location: pick(cities),
    status,
    leadScore: Math.floor(20 + rand() * 80),
    intent: pick(intents),
    sentiment: pick(sentiments),
    campaignId: campaign.id,
    campaignName: campaign.name,
    lastContacted,
    nextFollowUp,
    source: pick(sources),
    createdAt: daysAgo(created),
    notes:
      rand() > 0.5
        ? [
            {
              id: `${id}-note-1`,
              author: 'System',
              content: 'Imported from CRM sync.',
              createdAt: daysAgo(created - 1),
            },
          ]
        : [],
    timeline: [
      {
        id: `${id}-tl-1`,
        date: daysAgo(created),
        title: `Customer added from ${pick(sources)}`,
        kind: 'crm',
      },
    ],
  };
});

// Add richer timeline entries for the first 12 customers so detail pages feel real
customers.slice(0, 12).forEach((c, i) => {
  c.timeline.push({
    id: `${c.id}-tl-2`,
    date: c.lastContacted ?? daysAgo(2),
    title: 'AI call completed',
    description:
      i % 3 === 0
        ? 'Customer showed strong interest. Follow-up scheduled.'
        : i % 3 === 1
        ? 'Customer asked for pricing details via email.'
        : 'Customer requested a callback next week.',
    kind: 'call',
  });
  if (c.nextFollowUp) {
    c.timeline.push({
      id: `${c.id}-tl-3`,
      date: c.nextFollowUp,
      title: 'Follow-up scheduled',
      description: 'Automatically scheduled based on call outcome.',
      kind: 'follow-up',
    });
  }
  c.notes.push({
    id: `${c.id}-note-2`,
    author: 'Priya (Manager)',
    content: 'Good fit for the Growth plan — check budget on next call.',
    createdAt: daysAgo(1),
  });
});

// ------------------------------------------------------------------
// Calls (with transcripts + AI analysis)
// ------------------------------------------------------------------
const callStatuses: Call['status'][] = ['Completed', 'Completed', 'Completed', 'Failed', 'No Answer', 'Busy', 'Transferred', 'In Progress'];

function buildTranscript(customerName: string, intent: Intent, sentiment: Sentiment): TranscriptLine[] {
  const lines: TranscriptLine[] = [
    { id: 't1', speaker: 'ai', text: `Hi, am I speaking with ${customerName}? This is Ava calling from VoiceCRM AI regarding your recent inquiry.`, timestampSec: 0 },
    { id: 't2', speaker: 'customer', text: `Yes, speaking. What is this about?`, timestampSec: 6 },
    { id: 't3', speaker: 'ai', text: `Great — I saw you looked at our AI calling platform last week. Do you have a couple of minutes to talk through what you're trying to solve?`, timestampSec: 11 },
  ];
  if (intent === 'Interested' || intent === 'Pricing') {
    lines.push(
      { id: 't4', speaker: 'customer', text: `Sure, we're trying to automate our outbound follow-up calls. Can you tell me about pricing?`, timestampSec: 24 },
      { id: 't5', speaker: 'ai', text: `Absolutely. Our Growth plan starts at ₹14,999 per month for up to 5,000 minutes, and includes CRM sync. I can send a detailed breakdown — would email or WhatsApp work better?`, timestampSec: 33 },
      { id: 't6', speaker: 'customer', text: `Email is fine. I'm interested — send it over and maybe we can set up a demo.`, timestampSec: 46 },
      { id: 't7', speaker: 'ai', text: `Perfect, I've noted that down and I'll have a rep follow up tomorrow to schedule the demo. Thanks for your time!`, timestampSec: 55 }
    );
  } else if (intent === 'Not Interested') {
    lines.push(
      { id: 't4', speaker: 'customer', text: `Actually we already have a solution for this, not looking to switch right now.`, timestampSec: 22 },
      { id: 't5', speaker: 'ai', text: `Understood, thanks for letting me know. I'll make a note not to follow up further. Have a great day.`, timestampSec: 30 }
    );
  } else if (intent === 'Callback') {
    lines.push(
      { id: 't4', speaker: 'customer', text: `Now isn't a great time, can someone call me back next week?`, timestampSec: 19 },
      { id: 't5', speaker: 'ai', text: `Of course — I'll schedule a callback for next week at a similar time. Thanks for your patience!`, timestampSec: 27 }
    );
  } else if (intent === 'Support') {
    lines.push(
      { id: 't4', speaker: 'customer', text: `I'm actually having an issue with my existing account, not a new inquiry.`, timestampSec: 20 },
      { id: 't5', speaker: 'ai', text: `Ah, I apologize for the mix-up. Let me transfer you to our support team right away.`, timestampSec: 28 }
    );
  } else {
    lines.push(
      { id: 't4', speaker: 'customer', text: `Can you tell me more about how the AI agent actually sounds on real calls?`, timestampSec: 21 },
      { id: 't5', speaker: 'ai', text: `Great question — it uses natural, human-like speech and can handle interruptions and follow-up questions in real time.`, timestampSec: 29 }
    );
  }
  if (sentiment === 'Negative') {
    lines.push({ id: 't8', speaker: 'customer', text: `Honestly I'm a bit frustrated, I've gotten a few calls about this already.`, timestampSec: 62 });
  }
  return lines;
}

function analysisFor(intent: Intent, sentiment: Sentiment): Call['analysis'] {
  const leadScore =
    intent === 'Interested' ? 70 + Math.floor(rand() * 30) : intent === 'Pricing' ? 60 + Math.floor(rand() * 25) : intent === 'Not Interested' ? Math.floor(rand() * 25) : 30 + Math.floor(rand() * 40);
  const summaries: Record<Intent, string> = {
    Interested: 'Customer is interested in the premium plan and requested pricing information.',
    'Not Interested': 'Customer declined, already using an existing solution.',
    Pricing: 'Customer asked detailed pricing questions and requested a follow-up email.',
    Support: 'Call was misrouted — customer had an existing account issue and was transferred.',
    Callback: 'Customer requested a callback at a more convenient time.',
    Appointment: 'Customer agreed to a demo appointment, awaiting confirmation.',
    Unknown: 'Call ended without a clear next step; recommend manual review.',
  };
  const nextActions: Record<Intent, string> = {
    Interested: 'Send pricing details',
    'Not Interested': 'Mark as closed — do not contact',
    Pricing: 'Send pricing details and follow up in 2 days',
    Support: 'Ensure support ticket was created',
    Callback: 'Schedule callback',
    Appointment: 'Confirm appointment slot',
    Unknown: 'Review call recording',
  };
  return {
    intent,
    sentiment,
    leadScore,
    summary: summaries[intent],
    nextAction: nextActions[intent],
    followUpAt: rand() > 0.4 ? daysFromNow(1 + Math.floor(rand() * 4)) : undefined,
  };
}

export const calls: Call[] = Array.from({ length: 42 }).map((_, i) => {
  const customer = customers[i % customers.length];
  const agent = pick(agents);
  const campaign = pick(campaigns);
  const status = pick(callStatuses);
  const intent = pick(intents);
  const sentiment = pick(sentiments);
  const hasTranscript = status === 'Completed' || status === 'Transferred' || status === 'In Progress';
  return {
    id: `call-${i + 1}`,
    customerId: customer.id,
    customerName: customer.name,
    agentId: agent.id,
    agentName: agent.name,
    campaignId: campaign.id,
    campaignName: campaign.name,
    date: daysAgo(Math.floor(rand() * 14)),
    durationSec: status === 'No Answer' || status === 'Busy' || status === 'Failed' ? 0 : 40 + Math.floor(rand() * 260),
    status,
    intent,
    sentiment,
    transcript: hasTranscript ? buildTranscript(customer.name, intent, sentiment) : [],
    analysis: analysisFor(intent, sentiment),
  };
});

// ------------------------------------------------------------------
// Follow-ups
// ------------------------------------------------------------------
export const followUps: FollowUp[] = Array.from({ length: 18 }).map((_, i) => {
  const customer = customers[(i * 2) % customers.length];
  const offset = Math.floor(rand() * 10) - 3;
  const status: FollowUp['status'] = offset < 0 ? 'Completed' : offset === 0 ? 'Due' : rand() > 0.85 ? 'Cancelled' : 'Upcoming';
  return {
    id: `fu-${i + 1}`,
    customerId: customer.id,
    customerName: customer.name,
    reason: pick([
      'Send pricing details',
      'Confirm demo appointment',
      'Discuss renewal terms',
      'Follow up on support ticket',
      'Collect feedback',
      'Payment reminder callback',
    ]),
    date: offset < 0 ? daysAgo(-offset) : daysFromNow(offset),
    assignedTo: pick(['Ava — Sales Qualifier', 'Priya Sharma', 'Karthik Iyer', 'Neo — Support Concierge']),
    status,
  };
});

// ------------------------------------------------------------------
// Analytics
// ------------------------------------------------------------------
export const analytics: AnalyticsData = {
  totalCalls: 5460,
  successfulCalls: 3812,
  interestedLeads: 1864,
  conversionRate: 18.6,
  avgCallDurationSec: 172,
  humanTransferRate: 6.4,
  followUpRate: 22.1,
  callsOverTime: Array.from({ length: 14 }).map((_, i) => ({
    date: daysAgo(13 - i),
    calls: 260 + Math.floor(rand() * 180),
    successful: 160 + Math.floor(rand() * 140),
  })),
  intentDistribution: [
    { label: 'Interested', value: 34 },
    { label: 'Pricing', value: 18 },
    { label: 'Not Interested', value: 22 },
    { label: 'Callback', value: 11 },
    { label: 'Support', value: 8 },
    { label: 'Appointment', value: 4 },
    { label: 'Unknown', value: 3 },
  ],
  sentimentDistribution: [
    { label: 'Positive', value: 52 },
    { label: 'Neutral', value: 33 },
    { label: 'Negative', value: 15 },
  ],
  campaignPerformance: campaigns.map((c) => ({ name: c.name, successRate: c.successRate, calls: c.callsCompleted })),
  agentPerformance: agents.map((a) => ({ name: a.name, successRate: a.successRate, calls: a.callsHandled })),
  leadScoreDistribution: [
    { label: '0-20', value: 8 },
    { label: '21-40', value: 14 },
    { label: '41-60', value: 26 },
    { label: '61-80', value: 32 },
    { label: '81-100', value: 20 },
  ],
};

// ------------------------------------------------------------------
// Notifications
// ------------------------------------------------------------------
export const notifications: AppNotification[] = [
  { id: 'n1', kind: 'campaign', title: 'Campaign completed', description: '"Demo No-Show Recovery" finished with a 55% success rate.', createdAt: daysAgo(1), read: false },
  { id: 'n2', kind: 'follow-up', title: '42 follow-ups are due today', description: 'Review and reassign follow-ups from the Follow-ups page.', createdAt: daysAgo(0), read: false },
  { id: 'n3', kind: 'crm', title: 'CRM sync completed', description: 'HubSpot sync finished — 128 records updated.', createdAt: daysAgo(0), read: false },
  { id: 'n4', kind: 'agent', title: 'AI agent requires attention', description: '"Sol — Appointment Setter" has a low success rate this week.', createdAt: daysAgo(2), read: true },
  { id: 'n5', kind: 'system', title: 'Weekly analytics report ready', description: 'Your analytics summary for last week is ready to view.', createdAt: daysAgo(3), read: true },
];

// ------------------------------------------------------------------
// CRM Connections
// ------------------------------------------------------------------
export const crmConnections: CRMConnection[] = [
  { id: 'crm-hubspot', provider: 'HubSpot', description: 'Sync contacts, deals, and companies from HubSpot.', connected: true, lastSyncedAt: daysAgo(0), recordsSynced: 4820 },
  { id: 'crm-salesforce', provider: 'Salesforce', description: 'Sync leads and opportunities from Salesforce.', connected: false },
  { id: 'crm-zoho', provider: 'Zoho', description: 'Sync contacts and modules from Zoho CRM.', connected: false },
];

// ------------------------------------------------------------------
// Team members
// ------------------------------------------------------------------
export const teamMembers: TeamMember[] = [
  { id: 'tm-1', name: 'Priya Sharma', email: 'priya@voicecrm.ai', role: 'Admin', status: 'Active' },
  { id: 'tm-2', name: 'Karthik Iyer', email: 'karthik@voicecrm.ai', role: 'Manager', status: 'Active' },
  { id: 'tm-3', name: 'Divya Menon', email: 'divya@voicecrm.ai', role: 'Agent', status: 'Active' },
  { id: 'tm-4', name: 'Rahul Verma', email: 'rahul@voicecrm.ai', role: 'Agent', status: 'Invited' },
  { id: 'tm-5', name: 'Sneha Rao', email: 'sneha@voicecrm.ai', role: 'Manager', status: 'Suspended' },
];

export const currentUser = {
  id: 'user-1',
  fullName: 'Priya Sharma',
  email: 'priya@voicecrm.ai',
  role: 'Admin' as const,
  companyId: 'company-1',
};

export const currentCompany = {
  id: 'company-1',
  name: 'Bluepeak Retail',
  industry: 'E-commerce & Retail',
  plan: 'Growth' as const,
  timezone: 'Asia/Kolkata',
};

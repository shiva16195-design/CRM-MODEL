// ============================================================
// Simulated AI call engine.
//
// A real product would place calls through a telephony provider
// and score them with an LLM — both cost money per call/minute.
// For a free showcase demo we generate realistic-looking
// transcripts and analysis with plain rules instead. Swapping
// this module out for a real provider later does not require
// changing any route or the frontend contract.
// ============================================================
const { daysFromNow, pick } = require('./helpers');

function buildTranscript(customerName, agentName, intent, sentiment) {
  const lines = [
    { id: 't1', speaker: 'ai', text: `Hi, am I speaking with ${customerName}? This is ${agentName.split('—')[0].trim()} calling from VoiceCRM AI regarding your recent inquiry.`, timestampSec: 0 },
    { id: 't2', speaker: 'customer', text: 'Yes, speaking. What is this about?', timestampSec: 6 },
    { id: 't3', speaker: 'ai', text: "Great — I saw you looked at our AI calling platform last week. Do you have a couple of minutes to talk through what you're trying to solve?", timestampSec: 11 },
  ];

  if (intent === 'Interested' || intent === 'Pricing') {
    lines.push(
      { id: 't4', speaker: 'customer', text: "Sure, we're trying to automate our outbound follow-up calls. Can you tell me about pricing?", timestampSec: 24 },
      { id: 't5', speaker: 'ai', text: 'Absolutely. Our Growth plan starts at ₹14,999 per month for up to 5,000 minutes, and includes CRM sync. I can send a detailed breakdown — would email or WhatsApp work better?', timestampSec: 33 },
      { id: 't6', speaker: 'customer', text: "Email is fine. I'm interested — send it over and maybe we can set up a demo.", timestampSec: 46 },
      { id: 't7', speaker: 'ai', text: "Perfect, I've noted that down and I'll have a rep follow up tomorrow to schedule the demo. Thanks for your time!", timestampSec: 55 }
    );
  } else if (intent === 'Not Interested') {
    lines.push(
      { id: 't4', speaker: 'customer', text: 'Actually we already have a solution for this, not looking to switch right now.', timestampSec: 22 },
      { id: 't5', speaker: 'ai', text: "Understood, thanks for letting me know. I'll make a note not to follow up further. Have a great day.", timestampSec: 30 }
    );
  } else if (intent === 'Callback') {
    lines.push(
      { id: 't4', speaker: 'customer', text: "Now isn't a great time, can someone call me back next week?", timestampSec: 19 },
      { id: 't5', speaker: 'ai', text: "Of course — I'll schedule a callback for next week at a similar time. Thanks for your patience!", timestampSec: 27 }
    );
  } else if (intent === 'Support') {
    lines.push(
      { id: 't4', speaker: 'customer', text: "I'm actually having an issue with my existing account, not a new inquiry.", timestampSec: 20 },
      { id: 't5', speaker: 'ai', text: 'Ah, I apologize for the mix-up. Let me transfer you to our support team right away.', timestampSec: 28 }
    );
  } else {
    lines.push(
      { id: 't4', speaker: 'customer', text: 'Can you tell me more about how the AI agent actually sounds on real calls?', timestampSec: 21 },
      { id: 't5', speaker: 'ai', text: 'Great question — it uses natural, human-like speech and can handle interruptions and follow-up questions in real time.', timestampSec: 29 }
    );
  }

  if (sentiment === 'Negative') {
    lines.push({ id: 't8', speaker: 'customer', text: "Honestly I'm a bit frustrated, I've gotten a few calls about this already.", timestampSec: 62 });
  }

  return lines;
}

const SUMMARIES = {
  Interested: 'Customer is interested in the premium plan and requested pricing information.',
  'Not Interested': 'Customer declined, already using an existing solution.',
  Pricing: 'Customer asked detailed pricing questions and requested a follow-up email.',
  Support: 'Call was misrouted — customer had an existing account issue and was transferred.',
  Callback: 'Customer requested a callback at a more convenient time.',
  Appointment: 'Customer agreed to a demo appointment, awaiting confirmation.',
  Unknown: 'Call ended without a clear next step; recommend manual review.',
};

const NEXT_ACTIONS = {
  Interested: 'Send pricing details',
  'Not Interested': 'Mark as closed — do not contact',
  Pricing: 'Send pricing details and follow up in 2 days',
  Support: 'Ensure support ticket was created',
  Callback: 'Schedule callback',
  Appointment: 'Confirm appointment slot',
  Unknown: 'Review call recording',
};

function analysisFor(intent, sentiment) {
  const leadScore =
    intent === 'Interested'
      ? 70 + Math.floor(Math.random() * 30)
      : intent === 'Pricing'
      ? 60 + Math.floor(Math.random() * 25)
      : intent === 'Not Interested'
      ? Math.floor(Math.random() * 25)
      : 30 + Math.floor(Math.random() * 40);

  return {
    intent,
    sentiment,
    leadScore,
    summary: SUMMARIES[intent] || SUMMARIES.Unknown,
    nextAction: NEXT_ACTIONS[intent] || NEXT_ACTIONS.Unknown,
    followUpAt: Math.random() > 0.4 ? daysFromNow(1 + Math.floor(Math.random() * 4)) : undefined,
  };
}

const INTENTS = ['Interested', 'Not Interested', 'Pricing', 'Support', 'Callback', 'Appointment', 'Unknown'];
const SENTIMENTS = ['Positive', 'Neutral', 'Negative'];

// Used when "placing" a simulated call for a campaign/agent in the demo.
function simulateCallOutcome() {
  const intent = pick(INTENTS);
  const sentiment = pick(SENTIMENTS);
  const statusPool = ['Completed', 'Completed', 'Completed', 'Failed', 'No Answer', 'Busy', 'Transferred'];
  const status = pick(statusPool);
  return { intent, sentiment, status };
}

module.exports = { buildTranscript, analysisFor, simulateCallOutcome, INTENTS, SENTIMENTS };

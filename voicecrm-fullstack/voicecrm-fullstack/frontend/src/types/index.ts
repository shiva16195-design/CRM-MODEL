// ============================================================
// VoiceCRM AI — shared domain types
// These mirror the shape the future backend API is expected to
// return, so mock services and real services can be swapped
// without touching components.
// ============================================================

export type Role = 'Admin' | 'Manager' | 'Agent';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  companyId: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  timezone: string;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Qualified'
  | 'Not Interested'
  | 'Converted'
  | 'Follow-up';

export type Sentiment = 'Positive' | 'Neutral' | 'Negative';

export type Intent =
  | 'Interested'
  | 'Not Interested'
  | 'Pricing'
  | 'Support'
  | 'Callback'
  | 'Appointment'
  | 'Unknown';

export interface Customer {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  status: LeadStatus;
  leadScore: number; // 0-100
  intent: Intent;
  sentiment: Sentiment;
  campaignId?: string;
  campaignName?: string;
  lastContacted?: string; // ISO date
  nextFollowUp?: string; // ISO date
  source: 'HubSpot' | 'Salesforce' | 'Zoho' | 'Manual Import' | 'Manual';
  createdAt: string;
  notes: CustomerNote[];
  timeline: TimelineEvent[];
}

export interface CustomerNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description?: string;
  kind: 'call' | 'note' | 'system' | 'follow-up' | 'crm';
}

export type AgentType =
  | 'Sales Agent'
  | 'Customer Support Agent'
  | 'Payment Reminder Agent'
  | 'Appointment Agent'
  | 'Feedback Agent';

export type AgentStatus = 'Active' | 'Paused' | 'Draft';

export type AgentTone = 'Friendly' | 'Professional' | 'Helpful' | 'Concise';

export type AgentLanguage = 'English' | 'Tamil' | 'Hindi' | 'Telugu' | 'Malayalam' | 'Kannada';

export type AgentPermission =
  | 'Read customer information'
  | 'Update CRM'
  | 'Create notes'
  | 'Create tasks'
  | 'Schedule meetings'
  | 'Schedule follow-ups'
  | 'Transfer to human';

export interface VoiceSettings {
  provider: string;
  voice: string;
  language: AgentLanguage;
  speed: number; // 0.5 - 2.0
  tone: AgentTone;
}

export interface AIAgent {
  id: string;
  name: string;
  type: AgentType;
  description: string;
  goal: string;
  status: AgentStatus;
  tone: AgentTone;
  customInstructions?: string;
  conversationRules: string[];
  knowledgeBase?: string;
  languages: AgentLanguage[];
  permissions: AgentPermission[];
  voiceSettings: VoiceSettings;
  callsHandled: number;
  successRate: number; // 0-100
  createdAt: string;
}

export type CampaignStatus = 'Draft' | 'Scheduled' | 'Running' | 'Paused' | 'Completed';

export interface CampaignSchedule {
  startDate: string;
  endDate?: string;
  startTime: string;
  endTime: string;
  maxConcurrentCalls: number;
  timezone: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  agentId: string;
  agentName: string;
  status: CampaignStatus;
  targetLeadIds: string[];
  targetLeadCount: number;
  callsCompleted: number;
  callsRemaining: number;
  successRate: number;
  interested: number;
  notInterested: number;
  followUps: number;
  humanTransfers: number;
  schedule: CampaignSchedule;
  createdAt: string;
}

export type CallStatus = 'Completed' | 'Failed' | 'No Answer' | 'Busy' | 'Transferred' | 'In Progress';

export interface TranscriptLine {
  id: string;
  speaker: 'ai' | 'customer';
  text: string;
  timestampSec: number;
}

export interface CallAnalysis {
  intent: Intent;
  sentiment: Sentiment;
  leadScore: number;
  summary: string;
  nextAction: string;
  followUpAt?: string;
}

export interface Call {
  id: string;
  customerId: string;
  customerName: string;
  agentId: string;
  agentName: string;
  campaignId?: string;
  campaignName?: string;
  date: string; // ISO datetime
  durationSec: number;
  status: CallStatus;
  intent: Intent;
  sentiment: Sentiment;
  transcript: TranscriptLine[];
  analysis: CallAnalysis;
}

export type FollowUpStatus = 'Due' | 'Upcoming' | 'Completed' | 'Cancelled';

export interface FollowUp {
  id: string;
  customerId: string;
  customerName: string;
  reason: string;
  date: string; // ISO datetime
  assignedTo: string;
  status: FollowUpStatus;
}

export type CRMProvider = 'HubSpot' | 'Salesforce' | 'Zoho';

export interface CRMConnection {
  id: string;
  provider: CRMProvider;
  description: string;
  connected: boolean;
  lastSyncedAt?: string;
  recordsSynced?: number;
}

export interface AnalyticsPoint {
  label: string;
  value: number;
}

export interface AnalyticsData {
  totalCalls: number;
  successfulCalls: number;
  interestedLeads: number;
  conversionRate: number;
  avgCallDurationSec: number;
  humanTransferRate: number;
  followUpRate: number;
  callsOverTime: { date: string; calls: number; successful: number }[];
  intentDistribution: AnalyticsPoint[];
  sentimentDistribution: AnalyticsPoint[];
  campaignPerformance: { name: string; successRate: number; calls: number }[];
  agentPerformance: { name: string; successRate: number; calls: number }[];
  leadScoreDistribution: AnalyticsPoint[];
}

export type NotificationKind = 'campaign' | 'follow-up' | 'crm' | 'agent' | 'system';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'Active' | 'Invited' | 'Suspended';
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

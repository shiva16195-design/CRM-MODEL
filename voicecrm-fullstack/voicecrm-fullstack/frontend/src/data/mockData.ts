import type {
  AIAgent,
  AnalyticsData,
  AppNotification,
  Call,
  Campaign,
  CRMConnection,
  Customer,
  FollowUp,
  TeamMember,
  User,
} from '@/types';

// Empty application defaults. Real records are loaded only from the backend.
export const agents: AIAgent[] = [];
export const campaigns: Campaign[] = [];
export const customers: Customer[] = [];
export const calls: Call[] = [];
export const followUps: FollowUp[] = [];
export const analytics: AnalyticsData = {
  totalCalls: 0,
  successfulCalls: 0,
  interestedLeads: 0,
  conversionRate: 0,
  avgCallDurationSec: 0,
  humanTransferRate: 0,
  followUpRate: 0,
  callsOverTime: [],
  intentDistribution: [],
  sentimentDistribution: [],
  campaignPerformance: [],
  agentPerformance: [],
  leadScoreDistribution: [],
};
export const notifications: AppNotification[] = [];
export const crmConnections: CRMConnection[] = [];
export const teamMembers: TeamMember[] = [];

export const currentUser: User | null = null;
export const currentCompany = {
  id: '',
  name: '',
  industry: '',
  plan: '' as 'Starter',
  timezone: '',
};

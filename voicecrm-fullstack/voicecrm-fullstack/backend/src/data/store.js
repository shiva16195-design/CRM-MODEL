// In-memory application store.
// All collections start empty and are populated only through real user/API actions.
const { nextId } = require('../utils/helpers');
const database = require('./database');

const agents = [];
const campaigns = [];
const customers = [];
const calls = [];
const followUps = [];
const analytics = {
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
const notifications = [];
const crmConnections = [];
const teamMembers = [];
const companies = [];
const users = database.listUsers();

function toPublicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    companyId: user.companyId,
  };
}

module.exports = {
  nextId,
  agents,
  campaigns,
  customers,
  calls,
  followUps,
  analytics,
  notifications,
  crmConnections,
  teamMembers,
  companies,
  users,
  toPublicUser,
};

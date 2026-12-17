require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { requireAuth } = require('./middleware/auth');
const { users } = require('./data/store');

const authRoutes = require('./routes/auth.routes');
const customerRoutes = require('./routes/customers.routes');
const callRoutes = require('./routes/calls.routes');
const campaignRoutes = require('./routes/campaigns.routes');
const agentRoutes = require('./routes/agents.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const crmRoutes = require('./routes/crm.routes');
const followUpRoutes = require('./routes/followups.routes');
const notificationRoutes = require('./routes/notifications.routes');
const searchRoutes = require('./routes/search.routes');
const teamRoutes = require('./routes/team.routes');

const app = express();

const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174'
).split(',').map((s) => s.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'voicecrm-backend' }));

// Public
app.use('/api/auth', authRoutes);

// Everything else requires a logged-in demo session
app.use('/api/customers', requireAuth, customerRoutes);
app.use('/api/calls', requireAuth, callRoutes);
app.use('/api/campaigns', requireAuth, campaignRoutes);
app.use('/api/agents', requireAuth, agentRoutes);
app.use('/api/analytics', requireAuth, analyticsRoutes);
app.use('/api/crm', requireAuth, crmRoutes);
app.use('/api/follow-ups', requireAuth, followUpRoutes);
app.use('/api/notifications', requireAuth, notificationRoutes);
app.use('/api/search', requireAuth, searchRoutes);
app.use('/api/team', requireAuth, teamRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found.' });
});

// Central error handler — every route's asyncHandler forwards errors here.
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: err.message || 'Something went wrong.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`\nVoiceCRM AI backend running at http://localhost:${PORT}`);
  console.log(`Accounts and data start empty; create an account through the signup page.\n`);
});

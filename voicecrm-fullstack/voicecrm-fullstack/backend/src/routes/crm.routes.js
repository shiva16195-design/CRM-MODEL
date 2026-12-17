const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError } = require('../utils/helpers');
const store = require('../data/store');
const hubspot = require('../utils/hubspot');
const supabaseConfig = require('../config/supabase');

const router = express.Router();

// GET /api/crm/connections
router.get(
  '/connections',
  asyncHandler(async (req, res) => {
    const supabaseStatus = await supabaseConfig.testConnection('agents');
    res.json([
      ...store.crmConnections,
      {
        id: 'crm-supabase',
        provider: 'Supabase',
        description: 'Database synchronization for CRM records and AI agents.',
        connected: supabaseStatus.connected,
        lastSyncedAt: supabaseStatus.connected ? new Date().toISOString() : undefined,
        recordsSynced: 0,
      },
    ]);
  })
);

router.post(
  '/supabase/config',
  asyncHandler(async (req, res) => {
    const { projectUrl, apiKey } = req.body || {};
    if (!/^https?:\/\//i.test(String(projectUrl || '').trim())) {
      throw new ApiError('Enter a valid Supabase project URL.', 422);
    }
    if (!String(apiKey || '').trim()) {
      throw new ApiError('Enter a Supabase API key.', 422);
    }

    supabaseConfig.configure(projectUrl, apiKey);
    const status = await supabaseConfig.testConnection('agents');
    if (!status.connected) throw new ApiError(status.message, 502);
    res.json({ connected: true, projectUrl: process.env.SUPABASE_URL, message: status.message });
  })
);

router.post(
  '/supabase/test',
  asyncHandler(async (req, res) => {
    const status = await supabaseConfig.testConnection('agents');
    res.status(status.connected ? 200 : 502).json(status);
  })
);

// POST /api/crm/connect  { provider }
router.post(
  '/connect',
  asyncHandler(async (req, res) => {
    const { provider } = req.body || {};
    if (provider === 'Supabase') {
      const status = await supabaseConfig.testConnection('agents');
      if (!status.connected) throw new ApiError(status.message, 502);
      return res.json({
        id: 'crm-supabase',
        provider: 'Supabase',
        description: 'Database synchronization for CRM records and AI agents.',
        connected: true,
        lastSyncedAt: new Date().toISOString(),
        recordsSynced: 0,
      });
    }
    const conn = store.crmConnections.find((c) => c.provider === provider);
    if (!conn) throw new ApiError('Unknown CRM provider.', 404);

    if (provider === 'HubSpot' && hubspot.isConfigured()) {
      try {
        const count = await hubspot.fetchContactsCount();
        conn.connected = true;
        conn.lastSyncedAt = new Date().toISOString();
        conn.recordsSynced = count;
        return res.json({ ...conn, source: 'real' });
      } catch (err) {
        console.error('HubSpot connect failed:', err.message);
        throw new ApiError('Could not connect to the configured CRM provider.', 502);
      }
    }

    throw new ApiError('CRM provider integration is not configured.', 422);
  })
);

// POST /api/crm/:provider/disconnect
router.post(
  '/:provider/disconnect',
  asyncHandler(async (req, res) => {
    if (req.params.provider === 'Supabase') {
      return res.json({
        id: 'crm-supabase',
        provider: 'Supabase',
        description: 'Database synchronization for CRM records and AI agents.',
        connected: false,
      });
    }
    const conn = store.crmConnections.find((c) => c.provider === req.params.provider);
    if (!conn) throw new ApiError('Unknown CRM provider.', 404);
    conn.connected = false;
    res.json(conn);
  })
);

// POST /api/crm/:provider/sync
router.post(
  '/:provider/sync',
  asyncHandler(async (req, res) => {
    if (req.params.provider === 'Supabase') {
      const status = await supabaseConfig.testConnection('agents');
      if (!status.connected) throw new ApiError(status.message, 502);
      let recordsSynced = 0;
      for (const table of ['customers', 'agents', 'calls', 'campaigns', 'follow_ups']) {
        const { count, error } = await supabaseConfig.supabase
          .from(table)
          .select('*', { count: 'exact', head: true });
        if (!error) recordsSynced += count || 0;
      }
      return res.json({
        id: 'crm-supabase',
        provider: 'Supabase',
        description: 'Database synchronization for CRM records and AI agents.',
        connected: true,
        lastSyncedAt: new Date().toISOString(),
        recordsSynced,
      });
    }
    const conn = store.crmConnections.find((c) => c.provider === req.params.provider);
    if (!conn) throw new ApiError('Unknown CRM provider.', 404);

    if (conn.provider === 'HubSpot' && hubspot.isConfigured()) {
      try {
        const count = await hubspot.fetchContactsCount();
        conn.lastSyncedAt = new Date().toISOString();
        conn.recordsSynced = count;
        return res.json({ ...conn, source: 'real' });
      } catch (err) {
        console.error('HubSpot sync failed:', err.message);
        throw new ApiError('Could not sync the configured CRM provider.', 502);
      }
    }

    throw new ApiError('CRM provider integration is not configured.', 422);
  })
);

module.exports = router;

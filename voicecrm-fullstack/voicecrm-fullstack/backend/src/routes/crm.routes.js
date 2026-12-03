const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError } = require('../utils/helpers');
const store = require('../data/store');
const hubspot = require('../utils/hubspot');

const router = express.Router();

// GET /api/crm/connections
router.get(
  '/connections',
  asyncHandler(async (req, res) => {
    res.json([...store.crmConnections]);
  })
);

// POST /api/crm/connect  { provider }
router.post(
  '/connect',
  asyncHandler(async (req, res) => {
    const { provider } = req.body || {};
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
        console.error('HubSpot connect failed, falling back to simulated:', err.message);
      }
    }

    conn.connected = true;
    conn.lastSyncedAt = new Date().toISOString();
    conn.recordsSynced = Math.floor(2000 + Math.random() * 4000);
    res.json({ ...conn, source: 'simulated' });
  })
);

// POST /api/crm/:provider/disconnect
router.post(
  '/:provider/disconnect',
  asyncHandler(async (req, res) => {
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
    const conn = store.crmConnections.find((c) => c.provider === req.params.provider);
    if (!conn) throw new ApiError('Unknown CRM provider.', 404);

    if (conn.provider === 'HubSpot' && hubspot.isConfigured()) {
      try {
        const count = await hubspot.fetchContactsCount();
        conn.lastSyncedAt = new Date().toISOString();
        conn.recordsSynced = count;
        return res.json({ ...conn, source: 'real' });
      } catch (err) {
        console.error('HubSpot sync failed, falling back to simulated:', err.message);
      }
    }

    conn.lastSyncedAt = new Date().toISOString();
    res.json({ ...conn, source: 'simulated' });
  })
);

module.exports = router;

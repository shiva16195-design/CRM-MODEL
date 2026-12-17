const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const store = require('../data/store');
const supabaseConfig = require('../config/supabase');

function mapCampaign(c) {
  return {
    id: c.id, name: c.name, description: c.description || '', agentId: c.agent_id || '',
    agentName: c.agent_name || '', status: c.status, targetLeadIds: c.target_lead_ids || [],
    targetLeadCount: c.target_lead_count || 0, callsCompleted: c.calls_completed || 0,
    callsRemaining: c.calls_remaining || 0, successRate: c.success_rate || 0,
    interested: c.interested || 0, notInterested: c.not_interested || 0, followUps: c.follow_ups || 0,
    humanTransfers: c.human_transfers || 0, schedule: c.schedule || {}, createdAt: c.created_at,
  };
}

const router = express.Router();

// GET /api/campaigns
router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase
        .from('campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new ApiError(error.message, 502);
      return res.json((data || []).map(mapCampaign));
    }
    res.json([...store.campaigns]);
  })
);

// GET /api/campaigns/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const found = store.campaigns.find((c) => c.id === req.params.id);
    if (!found) throw new ApiError('Campaign not found.', 404);
    res.json(found);
  })
);

// POST /api/campaigns
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = req.body || {};
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase
        .from('campaigns')
        .insert({
          name: input.name || 'Untitled Campaign',
          description: input.description || '',
          agent_id: input.agentId || null,
          agent_name: input.agentName || '',
          status: 'Draft',
          target_lead_ids: input.targetLeadIds || [],
          target_lead_count: input.targetLeadCount || 0,
          calls_remaining: input.targetLeadCount || 0,
          schedule: input.schedule || {},
        })
        .select('*')
        .single();
      if (error) throw new ApiError(error.message, 502);
      return res.status(201).json(mapCampaign(data));
    }
    const newCampaign = {
      id: nextId('camp'),
      name: input.name || 'Untitled Campaign',
      description: input.description || '',
      agentId: input.agentId || '',
      agentName: input.agentName || '',
      status: 'Draft',
      targetLeadIds: input.targetLeadIds || [],
      targetLeadCount: input.targetLeadCount || 0,
      callsCompleted: 0,
      callsRemaining: input.targetLeadCount || 0,
      successRate: 0,
      interested: 0,
      notInterested: 0,
      followUps: 0,
      humanTransfers: 0,
      schedule: input.schedule || {
        startDate: new Date().toISOString(),
        startTime: '09:00',
        endTime: '18:00',
        maxConcurrentCalls: 5,
        timezone: 'Asia/Kolkata',
      },
      createdAt: new Date().toISOString(),
    };
    store.campaigns.unshift(newCampaign);
    res.status(201).json(newCampaign);
  })
);

// POST /api/campaigns/:id/start
router.post(
  '/:id/start',
  asyncHandler(async (req, res) => {
    const c = store.campaigns.find((x) => x.id === req.params.id);
    if (!c) throw new ApiError('Campaign not found.', 404);
    c.status = 'Running';
    res.json(c);
  })
);

// POST /api/campaigns/:id/pause
router.post(
  '/:id/pause',
  asyncHandler(async (req, res) => {
    const c = store.campaigns.find((x) => x.id === req.params.id);
    if (!c) throw new ApiError('Campaign not found.', 404);
    c.status = 'Paused';
    res.json(c);
  })
);

// POST /api/campaigns/:id/stop
router.post(
  '/:id/stop',
  asyncHandler(async (req, res) => {
    const c = store.campaigns.find((x) => x.id === req.params.id);
    if (!c) throw new ApiError('Campaign not found.', 404);
    c.status = 'Completed';
    res.json(c);
  })
);

module.exports = router;

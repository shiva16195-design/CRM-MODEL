const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError } = require('../utils/helpers');
const store = require('../data/store');
const supabaseConfig = require('../config/supabase');

function mapFollowUp(f) {
  return {
    id: f.id, customerId: f.customer_id || '', customerName: f.customer_name || '',
    reason: f.reason || '', date: f.date, assignedTo: f.assigned_to || '', status: f.status,
  };
}

const router = express.Router();

// GET /api/follow-ups
router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase
        .from('follow_ups')
        .select('*')
        .order('date', { ascending: true });
      if (error) throw new ApiError(error.message, 502);
      return res.json((data || []).map(mapFollowUp));
    }
    res.json([...store.followUps]);
  })
);

// PATCH /api/follow-ups/:id/status  { status }
router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = req.body || {};
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase
        .from('follow_ups').update({ status }).eq('id', req.params.id).select('*').single();
      if (error) throw new ApiError(error.message, 502);
      return res.json(mapFollowUp(data));
    }
    const fu = store.followUps.find((f) => f.id === req.params.id);
    if (!fu) throw new ApiError('Follow-up not found.', 404);
    fu.status = status;
    res.json(fu);
  })
);

// PATCH /api/follow-ups/:id/reschedule  { date }
router.patch(
  '/:id/reschedule',
  asyncHandler(async (req, res) => {
    const { date } = req.body || {};
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase
        .from('follow_ups').update({ date, status: 'Upcoming' }).eq('id', req.params.id).select('*').single();
      if (error) throw new ApiError(error.message, 502);
      return res.json(mapFollowUp(data));
    }
    const fu = store.followUps.find((f) => f.id === req.params.id);
    if (!fu) throw new ApiError('Follow-up not found.', 404);
    fu.date = date;
    fu.status = 'Upcoming';
    res.json(fu);
  })
);

module.exports = router;

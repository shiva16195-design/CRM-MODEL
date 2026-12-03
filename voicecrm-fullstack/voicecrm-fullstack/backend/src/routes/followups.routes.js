const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError } = require('../utils/helpers');
const store = require('../data/store');

const router = express.Router();

// GET /api/follow-ups
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json([...store.followUps]);
  })
);

// PATCH /api/follow-ups/:id/status  { status }
router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = req.body || {};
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
    const fu = store.followUps.find((f) => f.id === req.params.id);
    if (!fu) throw new ApiError('Follow-up not found.', 404);
    fu.date = date;
    fu.status = 'Upcoming';
    res.json(fu);
  })
);

module.exports = router;

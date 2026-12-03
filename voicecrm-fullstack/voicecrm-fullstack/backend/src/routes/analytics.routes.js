const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const store = require('../data/store');

const router = express.Router();

// GET /api/analytics
router.get(
  '/',
  asyncHandler(async (req, res) => {
    // Demo: filters (dateRange/campaignId/agentId/status) are accepted but the
    // aggregate mock dataset isn't reshaped by them yet — same as the original mock.
    res.json(store.analytics);
  })
);

module.exports = router;

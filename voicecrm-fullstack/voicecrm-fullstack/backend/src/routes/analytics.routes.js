const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const store = require('../data/store');

const router = express.Router();

// GET /api/analytics
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(store.analytics);
  })
);

module.exports = router;

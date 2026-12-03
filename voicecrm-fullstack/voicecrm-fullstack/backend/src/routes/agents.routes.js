const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const store = require('../data/store');

const router = express.Router();

// GET /api/agents
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json([...store.agents]);
  })
);

// GET /api/agents/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const found = store.agents.find((a) => a.id === req.params.id);
    if (!found) throw new ApiError('Agent not found.', 404);
    res.json(found);
  })
);

// POST /api/agents
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = req.body || {};
    const newAgent = {
      ...input,
      id: nextId('agent'),
      callsHandled: 0,
      successRate: 0,
      createdAt: new Date().toISOString(),
    };
    store.agents.unshift(newAgent);
    res.status(201).json(newAgent);
  })
);

module.exports = router;

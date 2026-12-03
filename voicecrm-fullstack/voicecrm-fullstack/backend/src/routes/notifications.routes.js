const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const store = require('../data/store');

const router = express.Router();

// GET /api/notifications
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json([...store.notifications]);
  })
);

// PATCH /api/notifications/:id/read
router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const n = store.notifications.find((x) => x.id === req.params.id);
    if (n) n.read = true;
    res.status(204).end();
  })
);

// PATCH /api/notifications/read-all
router.patch(
  '/read-all',
  asyncHandler(async (req, res) => {
    store.notifications.forEach((n) => (n.read = true));
    res.status(204).end();
  })
);

module.exports = router;

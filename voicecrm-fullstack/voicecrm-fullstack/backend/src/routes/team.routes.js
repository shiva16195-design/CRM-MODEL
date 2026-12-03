const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { nextId } = require('../utils/helpers');
const store = require('../data/store');

const router = express.Router();

// GET /api/team
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json([...store.teamMembers]);
  })
);

// POST /api/team/invite  { email, role }
router.post(
  '/invite',
  asyncHandler(async (req, res) => {
    const { email, role } = req.body || {};
    const member = { id: nextId('tm'), name: email.split('@')[0], email, role, status: 'Invited' };
    store.teamMembers.push(member);
    res.status(201).json(member);
  })
);

module.exports = router;

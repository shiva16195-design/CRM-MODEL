const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const store = require('../data/store');

const router = express.Router();

// GET /api/search?q=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) return res.json([]);

    const results = [
      ...store.customers
        .filter((c) => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q))
        .slice(0, 4)
        .map((c) => ({ id: c.id, type: 'Customer', title: c.name, subtitle: c.company, href: `/customers/${c.id}` })),
      ...store.campaigns
        .filter((c) => c.name.toLowerCase().includes(q))
        .slice(0, 3)
        .map((c) => ({ id: c.id, type: 'Campaign', title: c.name, subtitle: c.status, href: `/campaigns/${c.id}` })),
      ...store.agents
        .filter((a) => a.name.toLowerCase().includes(q) || a.type.toLowerCase().includes(q))
        .slice(0, 3)
        .map((a) => ({ id: a.id, type: 'AI Agent', title: a.name, subtitle: a.type, href: '/agents' })),
      ...store.calls
        .filter((c) => c.customerName.toLowerCase().includes(q))
        .slice(0, 3)
        .map((c) => ({ id: c.id, type: 'Call', title: `Call with ${c.customerName}`, subtitle: c.status, href: `/calls/${c.id}` })),
    ];
    res.json(results);
  })
);

module.exports = router;

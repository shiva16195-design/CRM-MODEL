const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const store = require('../data/store');
const hubspot = require('../utils/hubspot');

const router = express.Router();

// GET /api/customers
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, status, intent, sentiment, campaignId } = req.query;
    let results = [...store.customers];

    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.includes(q)
      );
    }
    if (status && status !== 'All') results = results.filter((c) => c.status === status);
    if (intent && intent !== 'All') results = results.filter((c) => c.intent === intent);
    if (sentiment && sentiment !== 'All') results = results.filter((c) => c.sentiment === sentiment);
    if (campaignId && campaignId !== 'All') results = results.filter((c) => c.campaignId === campaignId);

    res.json(results);
  })
);

// GET /api/customers/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const found = store.customers.find((c) => c.id === req.params.id);
    if (!found) throw new ApiError('Customer not found.', 404);
    res.json(found);
  })
);

// POST /api/customers
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = req.body || {};
    if (!String(input.name || '').trim()) {
      throw new ApiError('Customer name is required.', 422);
    }
    const newCustomer = {
      id: nextId('cust'),
      name: String(input.name).trim(),
      company: input.company || '',
      phone: input.phone || '',
      email: input.email || '',
      location: input.location || '',
      status: 'New',
      leadScore: 0,
      intent: 'Unknown',
      sentiment: 'Neutral',
      source: 'Manual',
      createdAt: new Date().toISOString(),
      notes: [],
      timeline: [{ id: nextId('tl'), date: new Date().toISOString(), title: 'Customer added manually', kind: 'system' }],
    };
    store.customers.unshift(newCustomer);
    res.status(201).json(newCustomer);
  })
);

// POST /api/customers/:id/notes
router.post(
  '/:id/notes',
  asyncHandler(async (req, res) => {
    const { content, author } = req.body || {};
    const customer = store.customers.find((c) => c.id === req.params.id);
    if (!customer) throw new ApiError('Customer not found.', 404);
    const note = { id: nextId('note'), author: author || 'You', content, createdAt: new Date().toISOString() };
    customer.notes.unshift(note);
    res.status(201).json(note);
  })
);

// POST /api/customers/:id/push-to-hubspot
// Bonus demo endpoint: actually creates this customer as a contact in your
// real, free HubSpot account. Requires HUBSPOT_ACCESS_TOKEN in backend/.env.
router.post(
  '/:id/push-to-hubspot',
  asyncHandler(async (req, res) => {
    const customer = store.customers.find((c) => c.id === req.params.id);
    if (!customer) throw new ApiError('Customer not found.', 404);
    if (!hubspot.isConfigured()) {
      throw new ApiError('HubSpot is not configured. Add HUBSPOT_ACCESS_TOKEN to backend/.env to enable this.', 400);
    }
    const result = await hubspot.createContactFromCustomer(customer);
    res.json({ hubspotContactId: result.id });
  })
);

module.exports = router;

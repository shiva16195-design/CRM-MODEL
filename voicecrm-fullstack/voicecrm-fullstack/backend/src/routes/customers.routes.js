const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const store = require('../data/store');
const hubspot = require('../utils/hubspot');
const supabaseConfig = require('../config/supabase');

function agentNameWorkflow(name) {
  const normalized = String(name).toLowerCase();
  if (normalized.startsWith('ava')) return 'Qualify lead and determine product-demo interest';
  if (normalized.startsWith('neo')) return 'Resolve support issue or route to human support';
  if (normalized.startsWith('pixel')) return 'Contact customer for payment reminder';
  if (normalized.startsWith('sol')) return 'Schedule or confirm an appointment';
  if (normalized.startsWith('iris')) return 'Collect post-purchase or service feedback';
  return 'Process uploaded customer record';
}

function nextActionForAgent(name) {
  const normalized = String(name).toLowerCase();
  if (normalized.startsWith('ava')) return 'Qualify lead and schedule demo';
  if (normalized.startsWith('neo')) return 'Assess support need';
  if (normalized.startsWith('pixel')) return 'Send payment reminder';
  if (normalized.startsWith('sol')) return 'Offer and confirm appointment slot';
  if (normalized.startsWith('iris')) return 'Collect and score feedback';
  return 'Review assigned record';
}

const router = express.Router();

// GET /api/customers
router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (supabaseConfig.isConfigured()) {
      let query = supabaseConfig.supabase.from('customers').select('*').order('created_at', { ascending: false });
      const { search, status, intent, sentiment, agentId } = req.query;
      if (search) query = query.or(`name.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
      if (status && status !== 'All') query = query.eq('status', status);
      if (intent && intent !== 'All') query = query.eq('intent', intent);
      if (sentiment && sentiment !== 'All') query = query.eq('sentiment', sentiment);
      if (agentId && agentId !== 'All') query = query.eq('assigned_agent_id', agentId);
      const { data, error } = await query;
      if (error) throw new ApiError(error.message, 502);
      return res.json((data || []).map((c) => ({
        id: c.id, name: c.name, company: c.company || '', phone: c.phone || '', email: c.email || '',
        location: c.location || '', status: c.status, leadScore: c.lead_score || 0, intent: c.intent,
        sentiment: c.sentiment, campaignId: c.campaign_id || undefined, campaignName: c.campaign_name || undefined,
        assignedAgentId: c.assigned_agent_id || undefined,
        lastContacted: c.last_contacted || undefined, nextFollowUp: c.next_follow_up || undefined,
        source: c.source || 'Manual', createdAt: c.created_at, notes: [], timeline: [],
      })));
    }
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
router.post(
  '/import',
  asyncHandler(async (req, res) => {
    const { fileName, mimeType, fileSize, agentId, rows } = req.body || {};
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new ApiError('The uploaded file contains no customer rows.', 422);
    }
    if (!agentId) throw new ApiError('Select an AI agent for the imported records.', 422);
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);

    const { data: agent, error: agentError } = await supabaseConfig.supabase
      .from('agents')
      .select('id,name')
      .eq('id', agentId)
      .maybeSingle();
    if (agentError) throw new ApiError(agentError.message, 502);
    if (!agent) throw new ApiError('Selected agent was not found.', 404);

    const normalizedRows = rows
      .map((row) => ({
        name: String(row.name || '').trim(),
        company: String(row.company || '').trim(),
        phone: String(row.phone || '').trim(),
        email: String(row.email || '').trim(),
        location: String(row.location || '').trim(),
        status: String(row.status || 'New').trim(),
        lead_score: Number.isFinite(Number(row.leadScore)) ? Number(row.leadScore) : 0,
        intent: String(row.intent || 'Unknown').trim(),
        sentiment: String(row.sentiment || 'Neutral').trim(),
        source: 'Manual Import',
        assigned_agent_id: agentId,
        source_file_name: fileName || '',
      }))
      .filter((row) => row.name);

    if (normalizedRows.length === 0) {
      throw new ApiError('No rows with a customer name were found.', 422);
    }

    const { data: upload, error: uploadError } = await supabaseConfig.supabase
      .from('customer_uploads')
      .insert({
        file_name: fileName || 'customers.csv',
        mime_type: mimeType || '',
        file_size: Number(fileSize) || 0,
        row_count: rows.length,
        imported_count: 0,
        rejected_count: rows.length - normalizedRows.length,
        assigned_agent_id: agentId,
        status: 'Importing',
      })
      .select('*')
      .single();
    if (uploadError) throw new ApiError(uploadError.message, 502);

    const importRows = normalizedRows.map((row) => ({ ...row, upload_id: upload.id }));
    const { data: customers, error: customerError } = await supabaseConfig.supabase
      .from('customers')
      .insert(importRows)
      .select('*');
    if (customerError) throw new ApiError(customerError.message, 502);

    await supabaseConfig.supabase
      .from('customer_uploads')
      .update({
        imported_count: customers?.length || 0,
        rejected_count: rows.length - (customers?.length || 0),
        status: 'Imported',
      })
      .eq('id', upload.id);

    const assignments = (customers || []).map((customer) => ({
      agent_id: agentId,
      customer_id: customer.id,
      upload_id: upload.id,
      status: 'Queued',
      workflow: agentNameWorkflow(agent.name),
      next_action: nextActionForAgent(agent.name),
    }));
    if (assignments.length > 0) {
      await supabaseConfig.supabase.from('agent_assignments').insert(assignments);
      await supabaseConfig.supabase.from('agent_activity').insert(
        assignments.map((assignment) => ({
          agent_id: assignment.agent_id,
          customer_id: assignment.customer_id,
          action: 'Customer records assigned',
          details: `Imported from ${fileName || 'upload'} and queued for ${agent.name}.`,
          status: 'Completed',
        }))
      );
    }

    res.status(201).json({
      imported: customers?.length || 0,
      rejected: rows.length - (customers?.length || 0),
      uploadId: upload.id,
    });
  })
);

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
    if (supabaseConfig.isConfigured()) {
      const { data, error } = await supabaseConfig.supabase
        .from('customers')
        .insert({
          name: String(input.name).trim(),
          company: input.company || '',
          phone: input.phone || '',
          email: input.email || '',
          location: input.location || '',
          status: input.status || 'New',
          lead_score: input.leadScore || 0,
          intent: input.intent || 'Unknown',
          sentiment: input.sentiment || 'Neutral',
          source: input.source || 'Manual',
        })
        .select('*')
        .single();
      if (error) throw new ApiError(error.message, 502);
      return res.status(201).json({
        id: data.id, name: data.name, company: data.company || '', phone: data.phone || '', email: data.email || '',
        location: data.location || '', status: data.status, leadScore: data.lead_score || 0, intent: data.intent,
        sentiment: data.sentiment, source: data.source || 'Manual', createdAt: data.created_at, notes: [], timeline: [],
      });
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

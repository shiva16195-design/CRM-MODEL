const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError, nextId } = require('../utils/helpers');
const store = require('../data/store');
const supabaseConfig = require('../config/supabase');

async function listSupabaseAgents() {
  if (!supabaseConfig.isConfigured()) {
    throw new ApiError('Supabase is not configured. Enter the project URL and API key in CRM Integrations.', 503);
  }
  const { data, error } = await supabaseConfig.supabase
    .from('agents')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new ApiError(error.message, 502);

  return (data || []).map((agent) => ({
    id: agent.id,
    name: agent.name,
    type: agent.type,
    description: agent.description || '',
    goal: agent.goal || '',
    status: agent.status || 'Draft',
    tone: agent.tone || 'Friendly',
    customInstructions: agent.custom_instructions || '',
    conversationRules: agent.conversation_rules || [],
    knowledgeBase: agent.knowledge_base || '',
    languages: agent.languages || [],
    permissions: agent.permissions || [],
    voiceSettings: agent.voice_settings || { provider: '', voice: '', language: 'English', speed: 1, tone: 'Friendly' },
    callsHandled: agent.calls_handled || 0,
    successRate: agent.success_rate || 0,
    createdAt: agent.created_at,
  }));
}

function toSupabaseAgent(input) {
  return {
    name: input.name,
    type: input.type,
    description: input.description || '',
    goal: input.goal || '',
    status: input.status || 'Draft',
    tone: input.tone || 'Friendly',
    custom_instructions: input.customInstructions || null,
    conversation_rules: input.conversationRules || [],
    knowledge_base: input.knowledgeBase || null,
    languages: input.languages || [],
    permissions: input.permissions || [],
    voice_settings: input.voiceSettings || {},
  };
}

function toSupabaseAgentUpdate(input) {
  const update = {};
  if (input.name !== undefined) update.name = input.name;
  if (input.type !== undefined) update.type = input.type;
  if (input.description !== undefined) update.description = input.description;
  if (input.goal !== undefined) update.goal = input.goal;
  if (input.status !== undefined) update.status = input.status;
  if (input.tone !== undefined) update.tone = input.tone;
  if (input.customInstructions !== undefined) update.custom_instructions = input.customInstructions;
  if (input.conversationRules !== undefined) update.conversation_rules = input.conversationRules;
  if (input.knowledgeBase !== undefined) update.knowledge_base = input.knowledgeBase;
  if (input.languages !== undefined) update.languages = input.languages;
  if (input.permissions !== undefined) update.permissions = input.permissions;
  if (input.voiceSettings !== undefined) update.voice_settings = input.voiceSettings;
  return update;
}

const router = express.Router();

// GET /api/agents
router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    res.json(await listSupabaseAgents());
  })
);

// GET /api/agents/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    const { data, error } = await supabaseConfig.supabase
      .from('agents')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();
    if (error) throw new ApiError(error.message, 502);
    if (!data) throw new ApiError('Agent not found.', 404);
    res.json((await listSupabaseAgents()).find((item) => item.id === data.id));
  })
);

// POST /api/agents
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = req.body || {};
    if (!String(input.name || '').trim()) throw new ApiError('Agent name is required.', 422);
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    const { data, error } = await supabaseConfig.supabase
      .from('agents')
      .insert(toSupabaseAgent(input))
      .select('*')
      .single();
    if (error?.code === '23505') throw new ApiError('An agent with this name already exists.', 409);
    if (error) throw new ApiError(error.message, 502);
    res.status(201).json((await listSupabaseAgents()).find((item) => item.id === data.id));
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    const input = req.body || {};
    const update = toSupabaseAgentUpdate(input);
    const { data, error } = await supabaseConfig.supabase
      .from('agents')
      .update(update)
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error?.code === '23505') throw new ApiError('An agent with this name already exists.', 409);
    if (error) throw new ApiError(error.message, 502);
    res.json((await listSupabaseAgents()).find((item) => item.id === data.id));
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    const { error } = await supabaseConfig.supabase
      .from('agents')
      .delete()
      .eq('id', req.params.id);
    if (error) throw new ApiError(error.message, 502);
    res.status(204).send();
  })
);

router.post(
  '/:id/process',
  asyncHandler(async (req, res) => {
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    const { customerIds, uploadId } = req.body || {};
    if (!Array.isArray(customerIds) || customerIds.length === 0) {
      throw new ApiError('Select at least one customer record to process.', 422);
    }

    const { data: agent, error: agentError } = await supabaseConfig.supabase
      .from('agents')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();
    if (agentError) throw new ApiError(agentError.message, 502);
    if (!agent) throw new ApiError('Agent not found.', 404);
    if (agent.status !== 'Active') throw new ApiError('Activate this agent before processing records.', 409);

    const { data: customers, error: customerError } = await supabaseConfig.supabase
      .from('customers')
      .select('*')
      .in('id', customerIds);
    if (customerError) throw new ApiError(customerError.message, 502);
    if (!customers || customers.length === 0) throw new ApiError('No matching customer records were found.', 404);

    const normalizedName = String(agent.name).toLowerCase();
    const workflow =
      normalizedName.startsWith('ava') ? 'Qualify lead and determine product-demo interest' :
      normalizedName.startsWith('neo') ? 'Resolve support issue or route to human support' :
      normalizedName.startsWith('pixel') ? 'Contact customer for payment reminder' :
      normalizedName.startsWith('sol') ? 'Schedule or confirm an appointment' :
      normalizedName.startsWith('iris') ? 'Collect post-purchase or service feedback' :
      'Process uploaded customer record';

    const nextAction =
      normalizedName.startsWith('ava') ? 'Qualify lead and schedule demo' :
      normalizedName.startsWith('neo') ? 'Assess support need' :
      normalizedName.startsWith('pixel') ? 'Send payment reminder' :
      normalizedName.startsWith('sol') ? 'Offer and confirm appointment slot' :
      normalizedName.startsWith('iris') ? 'Collect and score feedback' :
      'Review assigned record';

    const assignments = customers.map((customer) => ({
      agent_id: agent.id,
      customer_id: customer.id,
      upload_id: uploadId || null,
      status: 'Processing',
      workflow,
      next_action: nextAction,
      result: `Prepared ${customer.name} for ${workflow}.`,
    }));

    const { data: createdAssignments, error: assignmentError } = await supabaseConfig.supabase
      .from('agent_assignments')
      .insert(assignments)
      .select('*');
    if (assignmentError) throw new ApiError(assignmentError.message, 502);

    const activityRows = customers.map((customer) => ({
      agent_id: agent.id,
      customer_id: customer.id,
      action: workflow,
      details: `Processed real customer record ${customer.name}${customer.company ? ` from ${customer.company}` : ''}. Next action: ${nextAction}.`,
      status: 'Completed',
    }));
    await supabaseConfig.supabase.from('agent_activity').insert(activityRows);

    await supabaseConfig.supabase.from('calls').insert(
      customers.map((customer) => ({
        customer_id: customer.id,
        customer_name: customer.name,
        agent_id: agent.id,
        agent_name: agent.name,
        date: new Date().toISOString(),
        duration_sec: 0,
        status: 'In Progress',
        intent: customer.intent || 'Unknown',
        sentiment: customer.sentiment || 'Neutral',
        workflow,
        outcome: nextAction,
        transcript: [],
        analysis: {},
      }))
    );

    await supabaseConfig.supabase.from('follow_ups').insert(
      customers.map((customer) => ({
        customer_id: customer.id,
        customer_name: customer.name,
        reason: nextAction,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        assigned_to: agent.name,
        status: 'Upcoming',
      }))
    );

    res.json({
      agentId: agent.id,
      agentName: agent.name,
      processed: customers.length,
      assignments: createdAssignments || [],
      nextAction,
    });
  })
);

router.get(
  '/:id/activity',
  asyncHandler(async (req, res) => {
    if (!supabaseConfig.isConfigured()) throw new ApiError('Supabase is not configured.', 503);
    const { data, error } = await supabaseConfig.supabase
      .from('agent_activity')
      .select('*')
      .eq('agent_id', req.params.id)
      .order('created_at', { ascending: false });
    if (error) throw new ApiError(error.message, 502);
    res.json(data || []);
  })
);

module.exports = router;

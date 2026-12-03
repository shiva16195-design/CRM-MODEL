const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { ApiError } = require('../utils/helpers');
const store = require('../data/store');
const llm = require('../utils/llm');
const { analysisFor } = require('../utils/simulate');

const router = express.Router();

// GET /api/calls/recent?limit=6  (declared before /:id so it isn't swallowed by it)
router.get(
  '/recent',
  asyncHandler(async (req, res) => {
    const limit = Number(req.query.limit) || 6;
    const sorted = [...store.calls].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    res.json(sorted.slice(0, limit));
  })
);

// GET /api/calls
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, status, intent, sentiment, campaignId, agentId } = req.query;
    let results = [...store.calls].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter((c) => c.customerName.toLowerCase().includes(q) || c.agentName.toLowerCase().includes(q));
    }
    if (status && status !== 'All') results = results.filter((c) => c.status === status);
    if (intent && intent !== 'All') results = results.filter((c) => c.intent === intent);
    if (sentiment && sentiment !== 'All') results = results.filter((c) => c.sentiment === sentiment);
    if (campaignId && campaignId !== 'All') results = results.filter((c) => c.campaignId === campaignId);
    if (agentId && agentId !== 'All') results = results.filter((c) => c.agentId === agentId);

    res.json(results);
  })
);

// GET /api/calls/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const found = store.calls.find((c) => c.id === req.params.id);
    if (!found) throw new ApiError('Call not found.', 404);
    res.json(found);
  })
);

// POST /api/calls/:id/reanalyze
// Re-runs AI analysis on a call's transcript. Uses a real free-tier LLM
// via OpenRouter when OPENROUTER_API_KEY is configured; otherwise falls
// back to the zero-cost rule-based simulator so this endpoint always works.
router.post(
  '/:id/reanalyze',
  asyncHandler(async (req, res) => {
    const call = store.calls.find((c) => c.id === req.params.id);
    if (!call) throw new ApiError('Call not found.', 404);
    if (!call.transcript || call.transcript.length === 0) {
      throw new ApiError('This call has no transcript to analyze.', 422);
    }

    if (llm.isConfigured()) {
      try {
        const result = await llm.analyzeTranscriptWithLLM(call.transcript);
        call.analysis = {
          intent: result.intent,
          sentiment: result.sentiment,
          leadScore: result.leadScore,
          summary: result.summary,
          nextAction: result.nextAction,
          followUpAt: call.analysis.followUpAt,
        };
        call.intent = result.intent;
        call.sentiment = result.sentiment;
        return res.json({ ...call, analysisSource: 'llm' });
      } catch (err) {
        console.error('OpenRouter analysis failed, falling back to simulator:', err.message);
      }
    }

    call.analysis = { ...analysisFor(call.intent, call.sentiment), followUpAt: call.analysis.followUpAt };
    res.json({ ...call, analysisSource: 'simulated' });
  })
);

module.exports = router;

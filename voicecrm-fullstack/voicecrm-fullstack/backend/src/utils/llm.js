// ============================================================
// Optional: real LLM-powered call analysis via OpenRouter.
//
// OpenRouter (https://openrouter.ai) offers several models with
// a ":free" suffix that cost nothing to call, within rate limits.
// This is entirely opt-in: if OPENROUTER_API_KEY is not set, every
// caller should fall back to the rule-based simulator in
// simulate.js so the demo keeps working with zero setup and zero
// internet dependency.
//
// Uses Node's built-in fetch — no extra npm package, no added cost.
// ============================================================

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const VALID_INTENTS = ['Interested', 'Not Interested', 'Pricing', 'Support', 'Callback', 'Appointment', 'Unknown'];
const VALID_SENTIMENTS = ['Positive', 'Neutral', 'Negative'];

function isConfigured() {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

function buildPrompt(transcriptLines) {
  const conversation = transcriptLines.map((l) => `${l.speaker === 'ai' ? 'Agent' : 'Customer'}: ${l.text}`).join('\n');
  return `You are analyzing a sales/support call transcript for a CRM system. Read the transcript and respond with ONLY a raw JSON object — no markdown fences, no extra commentary — in exactly this shape:
{"intent": "<one of: ${VALID_INTENTS.join(', ')}>", "sentiment": "<one of: ${VALID_SENTIMENTS.join(', ')}>", "leadScore": <integer 0-100>, "summary": "<one sentence>", "nextAction": "<one short recommended action>"}

Transcript:
${conversation}`;
}

async function analyzeTranscriptWithLLM(transcriptLines) {
  if (!isConfigured()) return null;

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      // Optional but recommended by OpenRouter for free-tier usage:
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost:5173',
      'X-Title': 'VoiceCRM AI Demo',
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.1-8b-instruct:free',
      messages: [{ role: 'user', content: buildPrompt(transcriptLines) }],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`OpenRouter request failed (${response.status}): ${text.slice(0, 300)}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content || '';
  const cleaned = raw.replace(/```json|```/g, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`OpenRouter returned non-JSON content: ${cleaned.slice(0, 200)}`);
  }

  if (!VALID_INTENTS.includes(parsed.intent)) parsed.intent = 'Unknown';
  if (!VALID_SENTIMENTS.includes(parsed.sentiment)) parsed.sentiment = 'Neutral';
  parsed.leadScore = Math.max(0, Math.min(100, Math.round(Number(parsed.leadScore) || 0)));

  return parsed;
}

module.exports = { isConfigured, analyzeTranscriptWithLLM };

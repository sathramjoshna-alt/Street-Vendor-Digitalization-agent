'use strict';

const express = require('express');
const router = express.Router();
const { generateWithGranite, safeParseJSON, errorToResponse, getConfig } = require('../services/granite');
const { buildAdvisorPrompt } = require('../services/prompts');
const { retrieve, isReady } = require('../rag/pipeline');
const { DEMO_ADVISOR } = require('../data/demo-fallback');

router.post('/', async (req, res) => {
  const { business_type, location, language, query } = req.body;

  // Input validation
  if (!query || !query.trim()) {
    return res.status(400).json({ error: 'query is required.' });
  }
  if (!business_type || !business_type.trim()) {
    return res.status(400).json({ error: 'business_type is required.' });
  }
  if (!location || !location.trim()) {
    return res.status(400).json({ error: 'location is required.' });
  }

  const { configured } = getConfig();

  // Demo fallback if not configured
  if (!configured) {
    return res.json({ ...DEMO_ADVISOR, demo_mode: true });
  }

  // RAG retrieval
  const context = retrieve(query, {
    business_type,
    location,
    keywords: ['digital payment', 'schemes', 'marketing', 'seo'],
  }, 6);

  const prompt = buildAdvisorPrompt({
    business_type: business_type.trim(),
    location: location.trim(),
    language: language || 'English',
    query: query.trim(),
    context,
  });

  try {
    console.log("===== COMPLETE PROMPT =====");
console.log(prompt);
console.log("===========================");
    const raw = await generateWithGranite(prompt, { max_new_tokens: 2500 });
    console.log(raw);
    const parsed = safeParseJSON(raw);

    if (!parsed) {
      console.error('[Advisor] Failed to parse model output. Raw (first 200):', raw.slice(0, 200));
      return res.status(502).json({ error: 'invalid_model_output', message: 'Could not parse AI response. Please retry.' });
    }

    // Ensure required fields exist with fallbacks
    const response = {
      business_overview: parsed.business_overview || '',
      pricing_tips: parsed.pricing_tips || '',
      digital_payment_guide: parsed.digital_payment_guide || '',
      recommended_schemes: Array.isArray(parsed.recommended_schemes) ? parsed.recommended_schemes : [],
      local_seo_strategy: parsed.local_seo_strategy || '',
      customer_engagement_tips: parsed.customer_engagement_tips || '',
      promotional_content: parsed.promotional_content || '',
      next_actions: Array.isArray(parsed.next_actions) ? parsed.next_actions : [],
      rag_context_used: isReady(),
    };

    res.json(response);
  } catch (err) {
    if (err.message === 'DEMO_MODE') {
      return res.json({ ...DEMO_ADVISOR, demo_mode: true });
    }
    const errRes = errorToResponse(err);
    console.error('[Advisor] AI error:', errRes.error);
    res.status(502).json(errRes);
  }
});

module.exports = router;

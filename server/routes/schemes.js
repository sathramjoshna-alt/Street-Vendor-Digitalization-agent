'use strict';

const express = require('express');
const router = express.Router();
const { generateWithGranite, safeParseJSON, errorToResponse, getConfig } = require('../services/granite');
const { buildSchemesPrompt } = require('../services/prompts');
const { retrieve } = require('../rag/pipeline');
const { DEMO_SCHEMES } = require('../data/demo-fallback');

router.post('/search', async (req, res) => {
  const { business_type, state, vendor_type, support_type } = req.body;

  if (!business_type && !state && !vendor_type && !support_type) {
    return res.status(400).json({ error: 'At least one search parameter is required.' });
  }

  const { configured } = getConfig();

  if (!configured) {
    return res.json({ schemes: DEMO_SCHEMES.map(s => ({ ...s, demo_mode: true })), demo_mode: true });
  }

  const queryStr = [business_type, state, vendor_type, support_type, 'government scheme loan registration'].filter(Boolean).join(' ');
  const context = retrieve(queryStr, { business_type, keywords: ['scheme', 'loan', 'government', 'registration'] }, 7);

  const prompt = buildSchemesPrompt({
    business_type: business_type || '',
    state: state || '',
    vendor_type: vendor_type || '',
    support_type: support_type || '',
    context,
  });

  try {
    const raw = await generateWithGranite(prompt, { max_new_tokens: 1200 });
    const parsed = safeParseJSON(raw);

    if (!parsed) {
      console.error('[Schemes] Failed to parse model output.');
      return res.status(502).json({ error: 'invalid_model_output', message: 'Could not parse AI response. Please retry.' });
    }

    const schemes = Array.isArray(parsed) ? parsed : (parsed.schemes || [parsed]);
    res.json({ schemes });
  } catch (err) {
    if (err.message === 'DEMO_MODE') {
      return res.json({ schemes: DEMO_SCHEMES, demo_mode: true });
    }
    const errRes = errorToResponse(err);
    console.error('[Schemes] AI error:', errRes.error);
    res.status(502).json(errRes);
  }
});

module.exports = router;

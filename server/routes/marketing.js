'use strict';

const express = require('express');
const router = express.Router();
const { generateWithGranite, safeParseJSON, errorToResponse, getConfig } = require('../services/granite');
const { buildMarketingPrompt } = require('../services/prompts');
const { DEMO_MARKETING } = require('../data/demo-fallback');

router.post('/generate', async (req, res) => {
  const { business_type, product, offer, festival, language, tone } = req.body;

  if (!business_type || !business_type.trim()) return res.status(400).json({ error: 'business_type is required.' });
  if (!product || !product.trim()) return res.status(400).json({ error: 'product is required.' });

  const { configured } = getConfig();

  if (!configured) {
    return res.json({ ...DEMO_MARKETING, demo_mode: true });
  }

  const prompt = buildMarketingPrompt({
    business_type: business_type.trim(),
    product: product.trim(),
    offer: (offer || '').trim(),
    festival: (festival || '').trim(),
    language: language || 'English',
    tone: tone || 'Friendly and professional',
  });

  try {
    const raw = await generateWithGranite(prompt, { max_new_tokens: 700 });
    const parsed = safeParseJSON(raw);

    if (!parsed) {
      console.error('[Marketing] Failed to parse model output.');
      return res.status(502).json({ error: 'invalid_model_output', message: 'Could not parse AI response. Please retry.' });
    }

    res.json({
      whatsapp_message: parsed.whatsapp_message || '',
      social_caption: parsed.social_caption || '',
      customer_offer: parsed.customer_offer || '',
      festival_promotion: parsed.festival_promotion || '',
      poster_text: parsed.poster_text || '',
    });
  } catch (err) {
    if (err.message === 'DEMO_MODE') return res.json({ ...DEMO_MARKETING, demo_mode: true });
    const errRes = errorToResponse(err);
    console.error('[Marketing] AI error:', errRes.error);
    res.status(502).json(errRes);
  }
});

module.exports = router;

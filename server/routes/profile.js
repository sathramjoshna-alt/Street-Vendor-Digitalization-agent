'use strict';

const express = require('express');
const router = express.Router();
const { generateWithGranite, safeParseJSON, errorToResponse, getConfig } = require('../services/granite');
const { buildProfilePrompt } = require('../services/prompts');
const { DEMO_PROFILE } = require('../data/demo-fallback');

router.post('/', async (req, res) => {
  const { vendor_name, business_name, business_type, products, location, operating_hours, preferred_language } = req.body;

  if (!vendor_name || !vendor_name.trim()) return res.status(400).json({ error: 'vendor_name is required.' });
  if (!business_type || !business_type.trim()) return res.status(400).json({ error: 'business_type is required.' });
  if (!products || !products.trim()) return res.status(400).json({ error: 'products is required.' });
  if (!location || !location.trim()) return res.status(400).json({ error: 'location is required.' });

  const { configured } = getConfig();

  if (!configured) {
    return res.json({ ...DEMO_PROFILE, demo_mode: true });
  }

  const prompt = buildProfilePrompt({
    vendor_name: vendor_name.trim(),
    business_name: (business_name || '').trim(),
    business_type: business_type.trim(),
    products: products.trim(),
    location: location.trim(),
    operating_hours: (operating_hours || '').trim(),
    preferred_language: preferred_language || 'English',
  });

  try {
    const raw = await generateWithGranite(prompt, { max_new_tokens: 800 });
    const parsed = safeParseJSON(raw);

    if (!parsed) {
      console.error('[Profile] Failed to parse model output.');
      return res.status(502).json({ error: 'invalid_model_output', message: 'Could not parse AI response. Please retry.' });
    }

    res.json({
      business_name_suggestions: Array.isArray(parsed.business_name_suggestions) ? parsed.business_name_suggestions : [],
      short_description: parsed.short_description || '',
      detailed_profile: parsed.detailed_profile || '',
      tagline: parsed.tagline || '',
      listing_description: parsed.listing_description || '',
      social_media_bio: parsed.social_media_bio || '',
    });
  } catch (err) {
    if (err.message === 'DEMO_MODE') return res.json({ ...DEMO_PROFILE, demo_mode: true });
    const errRes = errorToResponse(err);
    console.error('[Profile] AI error:', errRes.error);
    res.status(502).json(errRes);
  }
});

module.exports = router;

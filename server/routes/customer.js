'use strict';

const express = require('express');
const router = express.Router();
const { generateWithGranite, safeParseJSON, errorToResponse, getConfig } = require('../services/granite');
const { buildCustomerMessagePrompt } = require('../services/prompts');
const { DEMO_CUSTOMER_MESSAGES } = require('../data/demo-fallback');

const VALID_MESSAGE_TYPES = ['welcome', 'thank_you', 'repeat_customer_offer', 'review_request', 'festival_greeting', 'customer_reengagement'];

router.post('/', async (req, res) => {
  const { business_type, message_type, language } = req.body;

  if (!business_type || !business_type.trim()) return res.status(400).json({ error: 'business_type is required.' });
  if (!message_type) return res.status(400).json({ error: 'message_type is required.' });
  if (!VALID_MESSAGE_TYPES.includes(message_type)) {
    return res.status(400).json({ error: `message_type must be one of: ${VALID_MESSAGE_TYPES.join(', ')}` });
  }

  const { configured } = getConfig();

  if (!configured) {
    const msg = DEMO_CUSTOMER_MESSAGES[message_type] || DEMO_CUSTOMER_MESSAGES.welcome;
    return res.json({
      message: msg,
      message_type,
      language: language || 'English',
      character_count: msg.length,
      demo_mode: true,
    });
  }

  const prompt = buildCustomerMessagePrompt({
    business_type: business_type.trim(),
    message_type,
    language: language || 'English',
  });

  try {
    const raw = await generateWithGranite(prompt, { max_new_tokens: 300 });
    const parsed = safeParseJSON(raw);

    if (!parsed || !parsed.message) {
      console.error('[Customer] Failed to parse model output.');
      return res.status(502).json({ error: 'invalid_model_output', message: 'Could not parse AI response. Please retry.' });
    }

    res.json({
      message: parsed.message,
      message_type: parsed.message_type || message_type,
      language: parsed.language || language || 'English',
      character_count: parsed.message.length,
    });
  } catch (err) {
    if (err.message === 'DEMO_MODE') {
      const msg = DEMO_CUSTOMER_MESSAGES[message_type] || DEMO_CUSTOMER_MESSAGES.welcome;
      return res.json({ message: msg, message_type, language: language || 'English', character_count: msg.length, demo_mode: true });
    }
    const errRes = errorToResponse(err);
    console.error('[Customer] AI error:', errRes.error);
    res.status(502).json(errRes);
  }
});

module.exports = router;

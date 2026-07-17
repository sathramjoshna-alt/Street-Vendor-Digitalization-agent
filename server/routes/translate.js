'use strict';

const express = require('express');
const router = express.Router();
const { generateWithGranite, safeParseJSON, errorToResponse, getConfig } = require('../services/granite');
const { buildTranslatePrompt } = require('../services/prompts');
const { DEMO_TRANSLATE } = require('../data/demo-fallback');

const SUPPORTED_LANGUAGES = ['English', 'Hindi', 'Telugu', 'Tamil', 'Marathi', 'Kannada'];

router.post('/', async (req, res) => {
  const { text, target_language } = req.body;

  if (!text || !text.trim()) return res.status(400).json({ error: 'text is required.' });
  if (!target_language) return res.status(400).json({ error: 'target_language is required.' });
  if (!SUPPORTED_LANGUAGES.includes(target_language)) {
    return res.status(400).json({ error: `target_language must be one of: ${SUPPORTED_LANGUAGES.join(', ')}` });
  }

  const { configured } = getConfig();

  if (!configured) {
    return res.json({ ...DEMO_TRANSLATE(text.trim(), target_language), demo_mode: true });
  }

  const prompt = buildTranslatePrompt({ text: text.trim(), target_language });

  try {
    const raw = await generateWithGranite(prompt, { max_new_tokens: 600 });
    const parsed = safeParseJSON(raw);

    if (!parsed || !parsed.translated_text) {
      // Return raw text if JSON parse fails for translation
      return res.json({
        translated_text: raw.trim(),
        target_language,
      });
    }

    res.json({
      translated_text: parsed.translated_text,
      target_language: parsed.target_language || target_language,
    });
  } catch (err) {
    if (err.message === 'DEMO_MODE') return res.json({ ...DEMO_TRANSLATE(text.trim(), target_language), demo_mode: true });
    const errRes = errorToResponse(err);
    console.error('[Translate] AI error:', errRes.error);
    res.status(502).json(errRes);
  }
});

module.exports = router;

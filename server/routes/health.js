'use strict';

const express = require('express');
const router = express.Router();
const { getConfig } = require('../services/granite');
const { isReady } = require('../rag/pipeline');

router.get('/', (req, res) => {
  const { configured } = getConfig();
  const ragReady = isReady();

  res.json({
    status: 'ok',
    granite_configured: configured,
    rag_ready: ragReady,
    demo_mode: !configured,
    model: configured ? 'ibm/granite-3-3-8b-instruct' : null,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;

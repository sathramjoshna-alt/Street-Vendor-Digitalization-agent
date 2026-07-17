'use strict';

/**
 * IBM Granite via watsonx.ai — backend service module.
 * All credentials are read exclusively from environment variables.
 * API keys are NEVER logged, returned to frontend, or exposed in any way.
 */

const axios = require('axios');

// ─── Config Validation ────────────────────────────────────────────────────────
function getConfig() {
  const apiKey = process.env.WATSONX_API_KEY;
  const projectId = process.env.WATSONX_PROJECT_ID;
  const baseUrl = process.env.WATSONX_URL;

  const configured = !!(apiKey && projectId && baseUrl);
  return { apiKey, projectId, baseUrl, configured };
}

// ─── IAM Token Cache ──────────────────────────────────────────────────────────
let _tokenCache = { token: null, expiresAt: 0 };

async function getIAMToken(apiKey) {
  const now = Date.now();
  if (_tokenCache.token && _tokenCache.expiresAt > now + 60_000) {
    return _tokenCache.token;
  }

  const res = await axios.post(
    'https://iam.cloud.ibm.com/identity/token',
    new URLSearchParams({
      grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
      apikey: apiKey,
    }),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 15_000,
    }
  );

  _tokenCache = {
    token: res.data.access_token,
    expiresAt: now + (res.data.expires_in || 3600) * 1000,
  };
  return _tokenCache.token;
}

// ─── Core Granite Request ─────────────────────────────────────────────────────
const MODEL_ID = 'ibm/granite-8b-code-instruct';

async function generateWithGranite(prompt, options = {}) {
  const { apiKey, projectId, baseUrl, configured } = getConfig();

  if (!configured) {
    throw new Error('DEMO_MODE');
  }

  let token;
  try {
    token = await getIAMToken(apiKey);
  } catch (err) {
    console.error('[Granite] IAM authentication failed.');
    throw new Error('AUTH_FAILED');
  }

  const decodingMethod = 'sample';

  const parameters = {
    decoding_method: decodingMethod,
    max_new_tokens: options.max_new_tokens || 2000,
    min_new_tokens: options.min_new_tokens || 1,
    stop_sequences: options.stop_sequences || [],
    repetition_penalty: 1.05,
  };

  // temperature is only valid for sampling; greedy decoding rejects it
  if (decodingMethod === 'sample') {
    parameters.temperature = 0.2;
  }

  const payload = {
    model_id: MODEL_ID,
    project_id: projectId,
    input: prompt,
    parameters,
  };

  // watsonx.ai text generation GA version: 2024-03-19
  const url = `${baseUrl.replace(/\/$/, '')}/ml/v1/text/generation?version=2024-03-19`;

  let res;
  try {
    res = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      timeout: 60_000,
    });
  } catch (err) {
    if (err.code === 'ECONNABORTED') throw new Error('TIMEOUT');
    if (err.response) {
      const status = err.response.status;
      if (status === 401 || status === 403) throw new Error('AUTH_FAILED');
      if (status === 429) throw new Error('RATE_LIMITED');
      // Log full error body so API rejections are visible in server logs
      console.error('[Granite] API error:', status, JSON.stringify(err.response.data));
      throw new Error('API_ERROR');
    }
    throw new Error('NETWORK_ERROR');
  }
    
  console.log("===== FULL IBM RESPONSE =====");
console.log(JSON.stringify(res.data, null, 2));
console.log("Generated Text:");
console.log(res.data?.results?.[0]?.generated_text);

const generated = res.data?.results?.[0]?.generated_text;

console.log("Generated Text:");
console.log(generated);

if (!generated || generated.trim() === "") {
    console.log("generated_text is empty or undefined");
    throw new Error("EMPTY_RESPONSE");
}

return generated.trim();
}

// ─── Safe JSON Parse ──────────────────────────────────────────────────────────
function safeParseJSON(text) {
  // Try direct parse
  try {
    return JSON.parse(text);
  } catch (_) {}

  // Try extracting JSON block from markdown code fence
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch (_) {}
  }

  // Try extracting first {...} block
  const braceMatch = text.match(/\{[\s\S]*\}/);
  if (braceMatch) {
    try {
      return JSON.parse(braceMatch[0]);
    } catch (_) {}
  }

  return null;
}

// ─── Error → User-Friendly Message ───────────────────────────────────────────
function errorToResponse(err) {
  const messages = {
    DEMO_MODE: { error: 'demo_mode', message: 'Running in demo mode — watsonx.ai credentials not configured.' },
    AUTH_FAILED: { error: 'auth_failed', message: 'IBM watsonx.ai authentication failed. Check your API key.' },
    TIMEOUT: { error: 'timeout', message: 'The AI request timed out. Please try again.' },
    RATE_LIMITED: { error: 'rate_limited', message: 'AI service rate limit reached. Please wait and retry.' },
    API_ERROR: { error: 'api_error', message: 'IBM Granite API returned an error. Please try again.' },
    NETWORK_ERROR: { error: 'network_error', message: 'Network error connecting to watsonx.ai. Check connectivity.' },
    EMPTY_RESPONSE: { error: 'empty_response', message: 'The AI model returned an empty response. Please retry.' },
  };
  return messages[err.message] || { error: 'unknown', message: 'An unexpected AI error occurred.' };
}

module.exports = { generateWithGranite, safeParseJSON, errorToResponse, getConfig };

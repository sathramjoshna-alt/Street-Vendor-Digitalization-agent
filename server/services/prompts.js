'use strict';

/**
 * Grounded prompt templates for IBM Granite.
 * The system instruction grounds the model in factual, practical advice
 * and prevents hallucination of government scheme details.
 */

const SYSTEM_INSTRUCTION = `You are an AI business digitalization advisor for Indian street vendors and micro-entrepreneurs.

Use the retrieved context below as the primary factual source for your response.
Provide simple, practical, low-cost, step-by-step guidance.
Do NOT invent government scheme eligibility rules, financial benefits, application links, or policy details that are not in the context.
If the retrieved information is insufficient or uncertain, clearly say the information should be verified from the official source.
Respond in the user's selected language.
Keep recommendations suitable for small informal businesses with limited capital and digital literacy.
Always output valid JSON matching the requested schema exactly.`;

// ─── Advisor Prompt ───────────────────────────────────────────────────────────
function buildAdvisorPrompt({ business_type, location, language, query, context }) {
  return `${SYSTEM_INSTRUCTION}

--- RETRIEVED CONTEXT ---
${context || 'No specific context retrieved. Provide general practical advice.'}
--- END CONTEXT ---

VENDOR DETAILS:
- Business Type: ${business_type || 'General street vendor'}
- Location: ${location || 'India'}
- Preferred Language: ${language || 'English'}

USER QUESTION: ${query}

Respond ONLY with a JSON object in this exact schema:
IMPORTANT:
Return valid JSON only.
Do not truncate the JSON.
Close every ] and }.
Do not add explanations.
{
  "business_overview": "2-3 sentence overview of their business situation and digital opportunity",
  "pricing_tips": "practical pricing advice for their specific business",
  "digital_payment_guide": "step-by-step UPI/QR setup guide for their business",
  "recommended_schemes": [
    { "name": "scheme name", "benefit": "what they get", "how_to_apply": "simple steps" }
  ],
  "local_seo_strategy": "how to appear in local online searches",
  "customer_engagement_tips": "practical tips for building customer loyalty",
  "promotional_content": "a sample WhatsApp message or offer they can use today",
  "next_actions": ["action 1", "action 2", "action 3", "action 4", "action 5"]
}`;
}

// ─── Business Profile Prompt ──────────────────────────────────────────────────
function buildProfilePrompt({ vendor_name, business_name, business_type, products, location, operating_hours, preferred_language }) {
  return `${SYSTEM_INSTRUCTION}

Create a professional digital business profile for this Indian street vendor.
Vendor Name: ${vendor_name}
Business Name: ${business_name || 'Not specified'}
Business Type: ${business_type}
Products/Services: ${products}
Location: ${location}
Operating Hours: ${operating_hours || 'Not specified'}
Language: ${preferred_language || 'English'}

Respond ONLY with a JSON object:
{
  "business_name_suggestions": ["name 1", "name 2", "name 3"],
  "short_description": "one line description under 80 characters",
  "detailed_profile": "3-4 sentence professional profile paragraph",
  "tagline": "catchy tagline under 10 words",
  "listing_description": "Google Maps / JustDial listing description under 150 characters",
  "social_media_bio": "WhatsApp/Facebook bio under 100 characters"
}`;
}

// ─── Schemes Search Prompt ────────────────────────────────────────────────────
function buildSchemesPrompt({ business_type, state, vendor_type, support_type, context }) {
  return `${SYSTEM_INSTRUCTION}

--- RETRIEVED CONTEXT ---
${context || 'No specific context retrieved.'}
--- END CONTEXT ---

Find government schemes for:
- Business Type: ${business_type || 'Street vendor'}
- State: ${state || 'Any state in India'}
- Vendor Type: ${vendor_type || 'Individual'}
- Support Needed: ${support_type || 'General'}

Based ONLY on the context above, respond with a JSON array:
[
  {
    "scheme_name": "official scheme name",
    "summary": "what this scheme does in 2 sentences",
    "eligibility": "who can apply",
    "benefits": "what vendors receive",
    "required_documents": ["doc 1", "doc 2"],
    "application_guidance": "step-by-step how to apply",
    "official_source": "ministry or department name",
    "verification_note": "Verify current eligibility and amounts from official sources as policies change."
  }
]`;
}

// ─── Marketing Prompt ─────────────────────────────────────────────────────────
function buildMarketingPrompt({ business_type, product, offer, festival, language, tone }) {
  return `${SYSTEM_INSTRUCTION}

Create marketing content for an Indian street vendor.
Business: ${business_type}
Product/Service: ${product}
Offer/Discount: ${offer || 'No specific offer'}
Festival/Occasion: ${festival || 'General'}
Language: ${language || 'English'}
Tone: ${tone || 'Friendly and professional'}

Respond ONLY with a JSON object:
{
  "whatsapp_message": "WhatsApp message under 160 characters with emoji",
  "social_caption": "Instagram/Facebook caption with hashtags",
  "customer_offer": "short offer announcement for customers",
  "festival_promotion": "festival-specific promotional message",
  "poster_text": "text for a simple printed poster (3-4 lines)"
}`;
}

// ─── Customer Message Prompt ──────────────────────────────────────────────────
function buildCustomerMessagePrompt({ business_type, message_type, language }) {
  const messageGuide = {
    welcome: 'a warm welcome message for new customers',
    thank_you: 'a thank you message after a purchase',
    repeat_customer_offer: 'a special offer message for loyal repeat customers',
    review_request: 'a polite request asking customers to share feedback or review',
    festival_greeting: 'a warm festival greeting that also mentions the business',
    customer_reengagement: 'a message to bring back customers who have not visited recently',
  };
  const guide = messageGuide[message_type] || 'a professional customer message';

  return `${SYSTEM_INSTRUCTION}

Write ${guide} for a ${business_type} street vendor.
Language: ${language || 'English'}
Keep it under 160 characters, warm, personal, suitable for WhatsApp.

Respond ONLY with a JSON object:
{
  "message": "the complete customer message",
  "message_type": "${message_type}",
  "language": "${language || 'English'}",
  "character_count": 0
}`;
}

// ─── Translation Prompt ───────────────────────────────────────────────────────
function buildTranslatePrompt({ text, target_language }) {
  return `Translate the following text accurately into ${target_language}.
Preserve the meaning, tone, and formatting.
Return ONLY a JSON object: { "translated_text": "...", "target_language": "${target_language}" }

Text to translate:
${text}`;
}

module.exports = {
  buildAdvisorPrompt,
  buildProfilePrompt,
  buildSchemesPrompt,
  buildMarketingPrompt,
  buildCustomerMessagePrompt,
  buildTranslatePrompt,
};

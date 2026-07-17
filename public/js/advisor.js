/**
 * AI Advisor conversation page — with translation support.
 */

(function() {
  const form = document.getElementById('advisor2-form');
  const submitBtn = document.getElementById('advisor2-submit');
  const errorEl = document.getElementById('advisor2-form-error');
  const convList = document.getElementById('advisor-conversation-list');
  const convActions = document.getElementById('advisor-conv-actions');
  const translatePanel = document.getElementById('translate-panel');
  const translateBtn = document.getElementById('translate-btn');
  const translationResult = document.getElementById('translation-result');
  const translatedText = document.getElementById('translated-text');
  const saveConvBtn = document.getElementById('save-conv-btn');
  const copyConvBtn = document.getElementById('copy-conv-btn');
  const clearConvBtn = document.getElementById('clear-conv-btn');

  let conversations = [];
  let lastAdviceText = '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(errorEl);

    const data = formToObj(form);
    const validErr = validateRequired(data, ['business_type', 'location', 'query']);
    if (validErr) { showError(errorEl, validErr); return; }

    const textEl = submitBtn.querySelector('.btn-text');
    const spinEl = submitBtn.querySelector('.btn-spinner');
    setLoading(submitBtn, true, textEl, spinEl);

    // Remove placeholder
    const ph = convList.querySelector('.conv-placeholder');
    if (ph) ph.remove();

    // Add loading entry
    const loadingId = 'conv-loading-' + Date.now();
    convList.insertAdjacentHTML('beforeend', `
      <div id="${loadingId}" class="conv-entry">
        <div class="conv-entry-query">❓ ${escHtml(data.query)}</div>
        <div>
          <div class="loading-skeleton" style="width:100%"></div>
          <div class="loading-skeleton" style="width:80%"></div>
          <div class="loading-skeleton" style="width:90%"></div>
        </div>
      </div>
    `);
    convList.scrollTop = convList.scrollHeight;

    try {
      const res = await API.getAdvisorAdvice(data);
      if (res.demo_mode) showDemoBadge();
      const entryHtml = buildConvEntryHtml(data, res);
      document.getElementById(loadingId).outerHTML = entryHtml;
      convList.scrollTop = convList.scrollHeight;
      conversations.push({ query: data.query, response: res });
      lastAdviceText = extractAdviceText(res);
      convActions.classList.remove('hidden');
      translatePanel.classList.remove('hidden');
    } catch (err) {
      document.getElementById(loadingId)?.remove();
      showError(errorEl, friendlyError(err));
    } finally {
      setLoading(submitBtn, false, textEl, spinEl);
    }
  });

  function buildConvEntryHtml(data, res) {
    const demoTag = res.demo_mode ? ' <span style="font-size:0.7rem;background:#f59e0b;color:#fff;padding:2px 6px;border-radius:4px">Demo</span>' : '';
    return `
      <div class="conv-entry">
        <div class="conv-entry-query">❓ ${escHtml(data.query)} (${escHtml(data.business_type)}, ${escHtml(data.location)})${demoTag}</div>
        <div class="conv-entry-body">
          ${res.business_overview ? `<p><strong>Overview:</strong> ${escHtml(res.business_overview)}</p>` : ''}
          ${res.pricing_tips ? `<p style="margin-top:0.5rem"><strong>💰 Pricing:</strong> ${escHtml(res.pricing_tips)}</p>` : ''}
          ${res.digital_payment_guide ? `<p style="margin-top:0.5rem"><strong>📱 Digital Payments:</strong> ${escHtml(res.digital_payment_guide)}</p>` : ''}
          ${res.local_seo_strategy ? `<p style="margin-top:0.5rem"><strong>🔍 Local SEO:</strong> ${escHtml(res.local_seo_strategy)}</p>` : ''}
          ${res.customer_engagement_tips ? `<p style="margin-top:0.5rem"><strong>🤝 Customer Engagement:</strong> ${escHtml(res.customer_engagement_tips)}</p>` : ''}
          ${res.next_actions && res.next_actions.length > 0 ? `
            <p style="margin-top:0.5rem"><strong>✅ Next Actions:</strong></p>
            <ul style="padding-left:1.2rem;margin-top:0.3rem">
              ${res.next_actions.map(a => `<li style="font-size:0.85rem">${escHtml(a)}</li>`).join('')}
            </ul>` : ''}
        </div>
      </div>
    `;
  }

  function extractAdviceText(res) {
    return [
      res.business_overview && `Overview: ${res.business_overview}`,
      res.pricing_tips && `Pricing Tips: ${res.pricing_tips}`,
      res.digital_payment_guide && `Digital Payments: ${res.digital_payment_guide}`,
      res.local_seo_strategy && `Local SEO: ${res.local_seo_strategy}`,
      res.customer_engagement_tips && `Customer Engagement: ${res.customer_engagement_tips}`,
      res.next_actions && `Next Actions:\n${res.next_actions.map(a => `- ${a}`).join('\n')}`,
    ].filter(Boolean).join('\n\n');
  }

  // ─── Translate ──────────────────────────────────────────────────────────────
  translateBtn.addEventListener('click', async () => {
    if (!lastAdviceText) return;
    const targetLang = document.getElementById('trans-language').value;
    const prevText = translateBtn.textContent;
    translateBtn.textContent = '⏳ Translating…';
    translateBtn.disabled = true;

    try {
      const res = await API.translateText({ text: lastAdviceText, target_language: targetLang });
      translatedText.textContent = res.translated_text || '';
      translationResult.classList.remove('hidden');
      if (res.demo_mode) showDemoBadge();
      // Attach copy button
      attachCopyButtons(translationResult);
    } catch (err) {
      translatedText.textContent = 'Translation failed: ' + friendlyError(err);
      translationResult.classList.remove('hidden');
    } finally {
      translateBtn.textContent = prevText;
      translateBtn.disabled = false;
    }
  });

  // ─── Save / Copy / Clear ────────────────────────────────────────────────────
  saveConvBtn.addEventListener('click', () => {
    const ok = saveToLocal('svda_conversation', conversations);
    saveConvBtn.textContent = ok ? '✅ Saved!' : '❌ Failed';
    setTimeout(() => { saveConvBtn.textContent = '💾 Save Plan'; }, 2000);
  });

  copyConvBtn.addEventListener('click', async () => {
    const text = [...$$('.conv-entry-body')].map(el => el.innerText).join('\n\n---\n\n');
    const ok = await copyText(text);
    copyConvBtn.textContent = ok ? '✅ Copied!' : '❌ Failed';
    setTimeout(() => { copyConvBtn.textContent = '📋 Copy Advice'; }, 2000);
  });

  clearConvBtn.addEventListener('click', () => {
    conversations = [];
    lastAdviceText = '';
    convList.innerHTML = `<div class="conv-placeholder"><span>🤖</span><p>Your conversation with the AI advisor will appear here.</p></div>`;
    convActions.classList.add('hidden');
    translatePanel.classList.add('hidden');
    translationResult.classList.add('hidden');
  });
})();

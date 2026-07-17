/**
 * Dashboard page — AI Advisor form and results.
 */

(function() {
  const form = document.getElementById('advisor-form');
  const submitBtn = document.getElementById('advisor-submit');
  const retryBtn = document.getElementById('advisor-retry');
  const errorEl = document.getElementById('advisor-form-error');
  const resultsSection = document.getElementById('advisor-results');
  const cardsGrid = document.getElementById('advisor-cards-grid');
  const demoNotice = document.getElementById('advisor-demo-notice');
  const savePlanBtn = document.getElementById('save-plan-btn');
  const copyPlanBtn = document.getElementById('copy-plan-btn');

  let lastResponse = null;

  function getSubmitState() {
    const textEl = submitBtn.querySelector('.btn-text');
    const spinEl = submitBtn.querySelector('.btn-spinner');
    return { textEl, spinEl };
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(errorEl);
    retryBtn.style.display = 'none';

    const data = formToObj(form);
    const validErr = validateRequired(data, ['business_type', 'location', 'query']);
    if (validErr) { showError(errorEl, validErr); return; }

    const { textEl, spinEl } = getSubmitState();
    setLoading(submitBtn, true, textEl, spinEl);
    renderLoadingSkeleton();

    try {
      const res = await API.getAdvisorAdvice(data);
      lastResponse = res;
      renderAdvisorResults(res);
      if (res.demo_mode) { showDemoBadge(); demoNotice.classList.remove('hidden'); }
      else { demoNotice.classList.add('hidden'); }
    } catch (err) {
      hideResults();
      showError(errorEl, friendlyError(err));
      retryBtn.style.display = '';
    } finally {
      setLoading(submitBtn, false, textEl, spinEl);
    }
  });

  retryBtn.addEventListener('click', () => {
    form.dispatchEvent(new Event('submit'));
  });

  function renderLoadingSkeleton() {
    resultsSection.classList.remove('hidden');
    cardsGrid.innerHTML = Array(8).fill(0).map(() => `
      <div class="result-card">
        <div class="loading-skeleton" style="width:60%;height:12px;margin-bottom:8px"></div>
        <div class="loading-skeleton" style="width:100%"></div>
        <div class="loading-skeleton" style="width:85%"></div>
        <div class="loading-skeleton" style="width:90%"></div>
      </div>
    `).join('');
  }

  function hideResults() {
    resultsSection.classList.add('hidden');
  }

  const CARD_DEFS = [
    { key: 'business_overview',     icon: '🏪', title: 'Business Overview',     type: 'text' },
    { key: 'pricing_tips',          icon: '💰', title: 'Pricing Tips',           type: 'text' },
    { key: 'digital_payment_guide', icon: '📱', title: 'Digital Payments',       type: 'text' },
    { key: 'recommended_schemes',   icon: '🏛️', title: 'Government Schemes',    type: 'schemes' },
    { key: 'local_seo_strategy',    icon: '🔍', title: 'Local SEO Strategy',     type: 'text' },
    { key: 'customer_engagement_tips', icon: '🤝', title: 'Customer Engagement', type: 'text' },
    { key: 'promotional_content',   icon: '📣', title: 'Promotional Content',    type: 'text' },
    { key: 'next_actions',          icon: '✅', title: 'Next Actions',           type: 'list' },
  ];

  function renderAdvisorResults(res) {
    resultsSection.classList.remove('hidden');
    cardsGrid.innerHTML = CARD_DEFS.map(def => {
      const value = res[def.key];
      if (!value || (Array.isArray(value) && value.length === 0)) return '';

      let bodyHtml = '';
      if (def.type === 'text') {
        bodyHtml = escHtml(value);
      } else if (def.type === 'list') {
        bodyHtml = '<ul>' + value.map(a => `<li>${escHtml(a)}</li>`).join('') + '</ul>';
      } else if (def.type === 'schemes') {
        bodyHtml = value.map(s => `
          <div class="scheme-item">
            <strong>${escHtml(s.name)}</strong><br>
            ${escHtml(s.benefit)}<br>
            <em style="font-size:0.8rem;color:#4a6565">${escHtml(s.how_to_apply || '')}</em>
          </div>
        `).join('');
      }

      return `
        <div class="result-card">
          <div class="result-card-title">${def.icon} ${def.title}</div>
          <div class="result-card-body">${bodyHtml}</div>
        </div>
      `;
    }).join('');
  }

  savePlanBtn.addEventListener('click', () => {
    if (!lastResponse) return;
    const ok = saveToLocal('svda_last_plan', lastResponse);
    savePlanBtn.textContent = ok ? '✅ Saved!' : '❌ Save failed';
    setTimeout(() => { savePlanBtn.textContent = '💾 Save Plan'; }, 2000);
  });

  copyPlanBtn.addEventListener('click', async () => {
    if (!lastResponse) return;
    const text = $$('.result-card-body').map(el => el.innerText).join('\n\n---\n\n');
    const ok = await copyText(text);
    copyPlanBtn.textContent = ok ? '✅ Copied!' : '❌ Failed';
    setTimeout(() => { copyPlanBtn.textContent = '📋 Copy All'; }, 2000);
  });
})();

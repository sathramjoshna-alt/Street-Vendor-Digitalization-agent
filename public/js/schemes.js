/**
 * Government Schemes search page.
 */

(function() {
  const form = document.getElementById('schemes-form');
  const submitBtn = document.getElementById('schemes-submit');
  const errorEl = document.getElementById('schemes-form-error');
  const placeholder = document.getElementById('schemes-placeholder');
  const resultsEl = document.getElementById('schemes-results');
  const cardsList = document.getElementById('schemes-cards-list');
  const demoNotice = document.getElementById('schemes-demo-notice');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(errorEl);

    const data = formToObj(form);

    const textEl = submitBtn.querySelector('.btn-text');
    const spinEl = submitBtn.querySelector('.btn-spinner');
    setLoading(submitBtn, true, textEl, spinEl);

    // Show skeleton
    placeholder.classList.add('hidden');
    resultsEl.classList.remove('hidden');
    cardsList.innerHTML = Array(2).fill(0).map(() => `
      <div class="scheme-card">
        <div class="loading-skeleton" style="width:50%;height:14px;margin-bottom:8px"></div>
        <div class="loading-skeleton" style="width:100%"></div>
        <div class="loading-skeleton" style="width:80%"></div>
        <div class="loading-skeleton" style="width:90%"></div>
      </div>
    `).join('');

    try {
      const res = await API.searchSchemes(data);
      const schemes = res.schemes || [];
      if (res.demo_mode) { showDemoBadge(); demoNotice.classList.remove('hidden'); }
      else { demoNotice.classList.add('hidden'); }
      renderSchemes(schemes);
    } catch (err) {
      resultsEl.classList.add('hidden');
      placeholder.classList.remove('hidden');
      showError(errorEl, friendlyError(err));
    } finally {
      setLoading(submitBtn, false, textEl, spinEl);
    }
  });

  function renderSchemes(schemes) {
    if (!schemes || schemes.length === 0) {
      cardsList.innerHTML = '<p style="color:#4a6565;font-size:0.88rem;padding:1rem 0">No schemes found for the selected criteria. Try broader search terms.</p>';
      return;
    }

    cardsList.innerHTML = schemes.map(s => `
      <div class="scheme-card">
        <div class="scheme-card-header">
          <div>
            <div class="scheme-name">🏛️ ${escHtml(s.scheme_name || '')}</div>
            <div class="scheme-source">Source: ${escHtml(s.official_source || 'Government of India')}</div>
          </div>
        </div>
        <div class="scheme-body">
          <div class="scheme-section">
            <strong>Summary:</strong> ${escHtml(s.summary || '')}
          </div>
          <div class="scheme-section">
            <strong>Eligibility:</strong> ${escHtml(s.eligibility || '')}
          </div>
          <div class="scheme-section">
            <strong>Benefits:</strong> ${escHtml(s.benefits || '')}
          </div>
          ${s.required_documents && s.required_documents.length > 0 ? `
          <div class="scheme-section">
            <strong>Required Documents:</strong>
            <div class="scheme-docs">
              ${s.required_documents.map(d => `<span class="doc-tag">${escHtml(d)}</span>`).join('')}
            </div>
          </div>` : ''}
          <div class="scheme-section">
            <strong>How to Apply:</strong> ${escHtml(s.application_guidance || '')}
          </div>
          ${s.verification_note ? `<div class="scheme-verify-note">📢 ${escHtml(s.verification_note)}</div>` : ''}
        </div>
      </div>
    `).join('');
  }
})();

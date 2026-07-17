/**
 * Business Profile Generator page.
 */

(function() {
  const form = document.getElementById('profile-form');
  const submitBtn = document.getElementById('profile-submit');
  const errorEl = document.getElementById('profile-form-error');
  const placeholder = document.getElementById('profile-placeholder');
  const resultsEl = document.getElementById('profile-results');
  const demoNotice = document.getElementById('profile-demo-notice');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(errorEl);

    const data = formToObj(form);
    const validErr = validateRequired(data, ['vendor_name', 'business_type', 'products', 'location']);
    if (validErr) { showError(errorEl, validErr); return; }

    const textEl = submitBtn.querySelector('.btn-text');
    const spinEl = submitBtn.querySelector('.btn-spinner');
    setLoading(submitBtn, true, textEl, spinEl);

    try {
      const res = await API.generateProfile(data);
      renderProfile(res);
      if (res.demo_mode) { showDemoBadge(); demoNotice.classList.remove('hidden'); }
      else { demoNotice.classList.add('hidden'); }
    } catch (err) {
      showError(errorEl, friendlyError(err));
    } finally {
      setLoading(submitBtn, false, textEl, spinEl);
    }
  });

  form.addEventListener('reset', () => {
    hideError(errorEl);
    placeholder.classList.remove('hidden');
    resultsEl.classList.add('hidden');
  });

  function renderProfile(res) {
    placeholder.classList.add('hidden');
    resultsEl.classList.remove('hidden');

    // Name suggestions
    const namesEl = document.getElementById('prof-names');
    namesEl.innerHTML = (res.business_name_suggestions || [])
      .map(n => `<span class="name-tag">${escHtml(n)}</span>`)
      .join('');

    document.getElementById('prof-tagline').textContent = res.tagline || '';
    document.getElementById('prof-short').textContent = res.short_description || '';
    document.getElementById('prof-detailed').textContent = res.detailed_profile || '';
    document.getElementById('prof-listing').textContent = res.listing_description || '';
    document.getElementById('prof-social').textContent = res.social_media_bio || '';

    attachCopyButtons(resultsEl);
  }
})();

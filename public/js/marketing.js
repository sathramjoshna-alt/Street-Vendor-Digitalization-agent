/**
 * Marketing Studio page.
 */

(function() {
  const form = document.getElementById('marketing-form');
  const submitBtn = document.getElementById('marketing-submit');
  const regenBtn = document.getElementById('marketing-regen');
  const errorEl = document.getElementById('marketing-form-error');
  const placeholder = document.getElementById('marketing-placeholder');
  const resultsEl = document.getElementById('marketing-results');
  const demoNotice = document.getElementById('marketing-demo-notice');

  let lastData = null;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(errorEl);

    const data = formToObj(form);
    const validErr = validateRequired(data, ['business_type', 'product']);
    if (validErr) { showError(errorEl, validErr); return; }

    lastData = data;
    await generateMarketing(data);
  });

  regenBtn.addEventListener('click', () => {
    if (lastData) generateMarketing(lastData);
  });

  async function generateMarketing(data) {
    const textEl = submitBtn.querySelector('.btn-text');
    const spinEl = submitBtn.querySelector('.btn-spinner');
    setLoading(submitBtn, true, textEl, spinEl);
    regenBtn.style.display = 'none';

    try {
      const res = await API.generateMarketing(data);
      renderMarketing(res);
      if (res.demo_mode) { showDemoBadge(); demoNotice.classList.remove('hidden'); }
      else { demoNotice.classList.add('hidden'); }
      regenBtn.style.display = '';
    } catch (err) {
      showError(errorEl, friendlyError(err));
    } finally {
      setLoading(submitBtn, false, textEl, spinEl);
    }
  }

  function renderMarketing(res) {
    placeholder.classList.add('hidden');
    resultsEl.classList.remove('hidden');

    document.getElementById('mkt-whatsapp').textContent = res.whatsapp_message || '';
    document.getElementById('mkt-social').textContent = res.social_caption || '';
    document.getElementById('mkt-offer-text').textContent = res.customer_offer || '';
    document.getElementById('mkt-festival-text').textContent = res.festival_promotion || '';
    document.getElementById('mkt-poster').textContent = res.poster_text || '';

    attachCopyButtons(resultsEl);
  }
})();

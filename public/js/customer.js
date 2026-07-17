/**
 * Customer Engagement Messages page.
 */

(function() {
  const form = document.getElementById('customer-form');
  const submitBtn = document.getElementById('customer-submit');
  const errorEl = document.getElementById('customer-form-error');
  const placeholder = document.getElementById('customer-placeholder');
  const resultEl = document.getElementById('customer-result');
  const demoNotice = document.getElementById('customer-demo-notice');
  const copyBtn = document.getElementById('copy-customer-msg');
  const regenBtn = document.getElementById('regenerate-customer-msg');

  let lastData = null;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(errorEl);

    const data = formToObj(form);
    const validErr = validateRequired(data, ['business_type', 'message_type']);
    if (validErr) { showError(errorEl, validErr); return; }

    lastData = data;
    await generateMessage(data);
  });

  regenBtn.addEventListener('click', () => {
    if (lastData) generateMessage(lastData);
  });

  copyBtn.addEventListener('click', async () => {
    const msgEl = document.getElementById('cust-message-text');
    const text = msgEl.textContent;
    const ok = await copyText(text);
    copyBtn.textContent = ok ? '✅ Copied!' : '❌ Failed';
    setTimeout(() => { copyBtn.textContent = '📋 Copy Message'; }, 2000);
  });

  const TYPE_LABELS = {
    welcome: '👋 Welcome',
    thank_you: '🙏 Thank You',
    repeat_customer_offer: '🎁 Loyalty Offer',
    review_request: '⭐ Review Request',
    festival_greeting: '🎊 Festival Greeting',
    customer_reengagement: '🔄 Re-engagement',
  };

  async function generateMessage(data) {
    const textEl = submitBtn.querySelector('.btn-text');
    const spinEl = submitBtn.querySelector('.btn-spinner');
    setLoading(submitBtn, true, textEl, spinEl);

    try {
      const res = await API.generateCustomerMessage(data);
      renderMessage(res);
      if (res.demo_mode) { showDemoBadge(); demoNotice.classList.remove('hidden'); }
      else { demoNotice.classList.add('hidden'); }
    } catch (err) {
      showError(errorEl, friendlyError(err));
    } finally {
      setLoading(submitBtn, false, textEl, spinEl);
    }
  }

  function renderMessage(res) {
    placeholder.classList.add('hidden');
    resultEl.classList.remove('hidden');

    document.getElementById('cust-message-text').textContent = res.message || '';
    document.getElementById('cust-msg-type').textContent = TYPE_LABELS[res.message_type] || res.message_type;
    document.getElementById('cust-lang-badge').textContent = res.language || 'English';
    document.getElementById('cust-char-count').textContent = `${res.character_count || res.message?.length || 0} chars`;
  }
})();

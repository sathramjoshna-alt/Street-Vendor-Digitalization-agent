/**
 * Shared utilities used across all page scripts.
 */

// ─── DOM Helpers ──────────────────────────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ─── Show / Hide Error ─────────────────────────────────────────────────────────
function showError(errorEl, message) {
  if (!errorEl) return;
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}
function hideError(errorEl) {
  if (!errorEl) return;
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

// ─── Button Loading State ─────────────────────────────────────────────────────
function setLoading(btn, loading, textEl, spinnerEl) {
  btn.disabled = loading;
  if (textEl) textEl.classList.toggle('hidden', loading);
  if (spinnerEl) spinnerEl.classList.toggle('hidden', !loading);
}

// ─── Copy to Clipboard ─────────────────────────────────────────────────────────
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_) {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

// ─── Copy Button Handler ───────────────────────────────────────────────────────
function attachCopyButtons(container = document) {
  $$('.copy-btn', container).forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.target;
      const target = document.getElementById(targetId);
      if (!target) return;
      const text = target.innerText || target.textContent;
      const ok = await copyText(text);
      if (ok) {
        const prev = btn.textContent;
        btn.textContent = '✅ Copied!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = prev; btn.classList.remove('copied'); }, 2000);
      }
    });
  });
}

// ─── Form Data to Object ──────────────────────────────────────────────────────
function formToObj(form) {
  const fd = new FormData(form);
  const obj = {};
  for (const [key, value] of fd.entries()) {
    obj[key] = value;
  }
  return obj;
}

// ─── Input Validation ─────────────────────────────────────────────────────────
function validateRequired(obj, fields) {
  for (const f of fields) {
    if (!obj[f] || !obj[f].toString().trim()) {
      return `Please fill in: ${f.replace(/_/g, ' ')}`;
    }
  }
  return null;
}

// ─── Escape HTML ──────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ─── Show Demo Badge ──────────────────────────────────────────────────────────
function showDemoBadge() {
  const badge = document.getElementById('demo-badge');
  if (badge) badge.classList.remove('hidden');
}

// ─── Save to Local Storage ────────────────────────────────────────────────────
function saveToLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, savedAt: new Date().toISOString() }));
    return true;
  } catch (_) { return false; }
}

// ─── User-Friendly Error Message ──────────────────────────────────────────────
function friendlyError(err) {
  if (err.status === 400) return err.message || 'Please check your input and try again.';
  if (err.status === 429) return 'Too many requests. Please wait a moment and retry.';
  if (err.status === 502 || err.status === 503) return 'AI service is temporarily unavailable. Please retry in a moment.';
  if (err.message && err.message.includes('fetch')) return 'Network error. Please check your connection.';
  return err.message || 'An unexpected error occurred. Please try again.';
}

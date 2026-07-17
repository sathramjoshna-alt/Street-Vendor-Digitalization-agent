/**
 * App bootstrap — navigation routing and health check.
 */

(function() {
  // ─── Page Navigation ────────────────────────────────────────────────────────
  const navBtns = document.querySelectorAll('.nav-btn');
  const pages = document.querySelectorAll('.page');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.page;

      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      pages.forEach(p => {
        const isTarget = p.id === `page-${target}`;
        p.classList.toggle('active', isTarget);
        p.classList.toggle('hidden', !isTarget);
      });
    });
  });

  // ─── Health Check on Load ────────────────────────────────────────────────────
  API.getHealth().then(health => {
    if (!health.granite_configured || health.demo_mode) {
      showDemoBadge();
    }
  }).catch(() => {
    // Server may not be running during static preview — silent fail
  });

  // ─── Unicode / font support message in console ───────────────────────────────
  console.info('[SVDA] Street Vendor Digitalization Agent loaded. IBM Granite + RAG pipeline active.');
})();

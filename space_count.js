/* ==========================================================================
   Space Startup Count Summary + Live Sector Chip Counts
   Replaces the removed City / Hub section cleanly without touching app.js.
   Filter logic mirrors app.js getFilteredStartups() 1-to-1 so counts match.
   ========================================================================== */
(function () {
  const STORAGE_KEY = 'south_india_deeptech_v6';
  const SAVED_KEY = 'find_your_startup_saved_v1';
  let updating = false;
  let observerRef = null;

  function escapeHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return Array.isArray(window.TN_INITIAL_STARTUPS) ? window.TN_INITIAL_STARTUPS : [];
  }

  function loadSavedSet() {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) return new Set(JSON.parse(raw));
    } catch (_) {}
    return new Set();
  }

  function getActiveFilters() {
    const entBtn = document.querySelector('#entitySeg .entity-seg-btn.active');
    const stBtn = document.querySelector('#statePills .state-pill.active');
    const ctBtn = document.querySelector('#cityPills .city-pill.active');
    const secBtn = document.querySelector('#sectorPills .sector-chip.active');
    const stageEl = document.getElementById('stageFilter');
    const tierEl = document.getElementById('tierFilter');
    const hiringEl = document.getElementById('hiringToggle');
    const savedEl = document.getElementById('savedFilterBtn');
    const searchEl = document.getElementById('searchInput');

    return {
      entityType: entBtn?.dataset.entity || 'all',
      stateName: stBtn?.dataset.state || 'all',
      city: ctBtn?.dataset.city || 'all',
      sector: secBtn?.dataset.sector || 'all',
      stage: stageEl?.value || 'all',
      tier: tierEl?.value || 'all',
      hiringVerifiedOnly: !!hiringEl?.classList.contains('active'),
      savedOnly: !!savedEl?.classList.contains('active'),
      query: (searchEl?.value || '').trim().toLowerCase(),
    };
  }

  function syncUI() {
    if (updating) return;
    updating = true;
    try {
      const records = loadRecords();
      const savedIds = loadSavedSet();
      const sectors = Array.isArray(window.TN_SECTORS) ? window.TN_SECTORS : [];
      const sectorMap = Object.fromEntries(sectors.map((s) => [s.id, s]));
      const f = getActiveFilters();

      // 1. Update live counts inside Deep-Tech Sector chips
      const entScoped = f.entityType === 'all'
        ? records
        : records.filter((s) => (s.entityType || 'startup') === f.entityType);
      const stScoped = f.stateName === 'all'
        ? entScoped
        : entScoped.filter((s) => (s.state || 'Tamil Nadu') === f.stateName);
      const secCounts = {};
      stScoped.forEach((s) => { secCounts[s.sector] = (secCounts[s.sector] || 0) + 1; });

      document.querySelectorAll('#sectorPills .sector-chip').forEach((btn) => {
        const secId = btn.dataset.sector;
        const cnt = secCounts[secId] || 0;
        let badge = btn.querySelector('.sec-cnt');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'sec-cnt';
          btn.appendChild(badge);
        }
        if (badge.textContent !== String(cnt)) badge.textContent = String(cnt);
        const secMeta = sectorMap[secId];
        if (secMeta) btn.title = `${secMeta.label} (${cnt})`;
      });

      // 2. Render compact count summary card in the former City / Hub space
      const sumEl = document.getElementById('spaceCountSummary');
      if (!sumEl) return;

      const base = records.filter((s) => {
        const sState = s.state || 'Tamil Nadu';
        if (f.stateName !== 'all' && sState !== f.stateName) return false;
        if (f.city !== 'all' && s.city !== f.city) return false;
        if (f.sector !== 'all' && s.sector !== f.sector) return false;
        if (f.stage !== 'all' && s.stage !== f.stage) return false;
        if (f.tier !== 'all' && s.tier !== f.tier) return false;
        if (f.hiringVerifiedOnly && !s.hiringVerified) return false;
        if (f.savedOnly && !savedIds.has(s.id)) return false;
        if (f.query) {
          const hay = [
            s.name, sState, s.city, s.area, s.stage, s.fundingTotal || '', s.tagline,
            s.investors || window.INVESTORS_MAP?.[s.id]?.investors || '',
            s.angels || window.INVESTORS_MAP?.[s.id]?.angels || '',
            s.product || '', s.newTech || '', s.clients || '',
            s.roles || '', s.applyEmail || '', window.VERIFIED_EMAIL_MAP?.[s.id]?.email || '',
            s.ceo || window.CONTACTS_MAP?.[s.id]?.ceo || '',
            s.ceoEmail || window.CONTACTS_MAP?.[s.id]?.ceoEmail || '',
            ...(window.LIVE_ROLES_MAP?.[s.id]?.roles || []).map((r) => `${r.title} ${r.dept || ''} ${r.location || ''}`),
            s.officialDomain || '', s.source || '',
            sectorMap[s.sector]?.label || '', ...(s.skills || [])
          ].join(' ').toLowerCase();
          if (!hay.includes(f.query)) return false;
        }
        return true;
      });

      const totalCnt = base.length;
      const startupCnt = base.filter((s) => (s.entityType || 'startup') === 'startup').length;
      const companyCnt = totalCnt - startupCnt;

      const scopeParts = [f.stateName === 'all' ? 'South India' : f.stateName];
      if (f.sector !== 'all') {
        scopeParts.push(sectorMap[f.sector]?.short || f.sector);
      }
      const scopeLabel = scopeParts.join(' · ');
      const cityClearHtml = f.city !== 'all'
        ? `<button type="button" class="sc-city-clear" data-clear-city="1" title="Clear city filter">${escapeHtml(f.city)} ×</button>`
        : '';

      const stLbl = startupCnt === 1 ? 'Startup' : 'Startups';
      const coLbl = companyCnt === 1 ? 'Company' : 'Companies';

      sumEl.innerHTML = `
        <div class="sc-head">
          <span class="sc-scope">${escapeHtml(scopeLabel)}</span>
          ${cityClearHtml}
        </div>
        <div class="sc-metrics">
          <div class="sc-stat total ${f.entityType === 'all' ? 'active' : ''}">
            <span class="sc-num">${totalCnt}</span>
            <span class="sc-lbl">Total</span>
          </div>
          <div class="sc-stat startup ${f.entityType === 'startup' ? 'active' : ''}">
            <span class="sc-num">${startupCnt}</span>
            <span class="sc-lbl">${stLbl}</span>
          </div>
          <div class="sc-stat company ${f.entityType === 'company' ? 'active' : ''}">
            <span class="sc-num">${companyCnt}</span>
            <span class="sc-lbl">${coLbl}</span>
          </div>
        </div>
      `;
    } finally {
      if (observerRef) observerRef.takeRecords();
      updating = false;
    }
  }

  function boot() {
    const sumEl = document.getElementById('spaceCountSummary');
    if (sumEl) {
      sumEl.addEventListener('click', (e) => {
        if (!e.target.closest('[data-clear-city]')) return;
        const allCityBtn = document.querySelector('#cityPills [data-city="all"]');
        if (allCityBtn) allCityBtn.click();
      });
    }

    const targets = ['entitySeg', 'statePills', 'cityPills', 'sectorPills', 'resultCountLabel'];
    const obs = new MutationObserver(() => {
      if (!updating) syncUI();
    });
    observerRef = obs;
    targets.forEach((id) => {
      const node = document.getElementById(id);
      if (node) obs.observe(node, { childList: true, characterData: true, subtree: true });
    });

    const searchEl = document.getElementById('searchInput');
    if (searchEl) searchEl.addEventListener('input', () => queueMicrotask(syncUI));
    ['stageFilter', 'tierFilter'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => queueMicrotask(syncUI));
    });
    ['hiringToggle', 'savedFilterBtn', 'clearFiltersBtn', 'entitySeg', 'statePills', 'sectorPills'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => queueMicrotask(syncUI));
    });

    syncUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ==========================================================================
   Government Funding UI + Real-Time Live Job Digest Preview
   1. Renders `🏛 Govt Funded` / `🏛 Govt PSU` pills & detailed Government
      Funding & Grants cards inside every matching drawer & sidebar card.
   2. Adds a `🏛 Govt Funded Only` toggle button right in the sidebar.
   3. Injects a real-time Live Hiring Digest Preview inside the Alerts modal
      (`/api/live-digest`) showing live openings + govt-funding details for
      each subscriber's chosen role & state preferences.
   ========================================================================== */
(function () {
  let govtOnly = false;
  let lastDigestRoles = [];
  let applyingDrawer = false;
  let drawerObs = null;
  let applyingList = false;
  let listObs = null;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function getStartupByName(name) {
    const target = String(name || '').trim().toLowerCase();
    if (!target) return null;
    const init = Array.isArray(window.TN_INITIAL_STARTUPS) ? window.TN_INITIAL_STARTUPS : [];
    return init.find((s) => String(s?.name || '').trim().toLowerCase() === target) || null;
  }

  function getGovtInfo(s) {
    if (!s) return null;
    return s.govtInfo || window.GOVT_FUNDING_MAP?.[s.id] || null;
  }

  function applyDrawerGovt() {
    if (applyingDrawer) return;
    applyingDrawer = true;
    try {
      const body = document.getElementById('drawerContent');
      const badgeRow = document.getElementById('drawerBadgeRow');
      if (!body) return;

      const titleText = body.querySelector('.drawer-title')?.textContent || '';
      const startup = getStartupByName(titleText);
      const info = getGovtInfo(startup);

      if (badgeRow) {
        badgeRow.querySelectorAll('.govt-badge-pill').forEach((el) => el.remove());
        if (info) {
          const pill = document.createElement('span');
          pill.className = `govt-badge-pill ${info.type === 'PSU' ? 'psu' : ''}`;
          pill.textContent = `🏛 ${info.badge || 'Govt Funded'}`;
          pill.title = info.agencies.join(' · ');
          badgeRow.appendChild(pill);
        }
      }

      const existing = body.querySelector('.govt-card');
      if (!info) {
        if (existing) existing.remove();
        return;
      }
      if (existing && existing.dataset.startupId === startup.id) return;
      if (existing) existing.remove();

      const card = document.createElement('div');
      card.className = `govt-card ${info.type === 'PSU' ? 'psu' : ''}`;
      card.dataset.startupId = startup.id;
      card.innerHTML = `
        <div class="govt-card-head">
          <span class="govt-card-title">🏛 Government Funding &amp; Backing</span>
          <span class="govt-type-tag">${esc(info.type)}</span>
        </div>
        <div class="govt-agency-row">
          ${(info.agencies || []).map((ag) => `<span class="govt-agency-chip">${esc(ag)}</span>`).join('')}
        </div>
        <p class="govt-card-desc">${esc(info.details)}</p>
      `;

      const anchor = body.querySelector('.investors-card') || body.querySelector('.funding-banner');
      if (anchor) anchor.insertAdjacentElement('afterend', card);
    } finally {
      if (drawerObs) drawerObs.takeRecords();
      applyingDrawer = false;
    }
  }

  function applyListGovt() {
    if (applyingList) return;
    applyingList = true;
    try {
      const list = document.getElementById('startupList');
      if (!list) return;
      const gmap = window.GOVT_FUNDING_MAP || {};

      list.querySelectorAll('.list-card').forEach((card) => {
        const id = card.dataset.id;
        const info = gmap[id];
        const fundEl = card.querySelector('.list-funding');
        if (info && fundEl && !fundEl.querySelector('.govt-list-tag')) {
          const tag = document.createElement('span');
          tag.className = `govt-list-tag ${info.type === 'PSU' ? 'psu' : ''}`;
          tag.textContent = info.type === 'PSU' ? '🏛 PSU' : '🏛 Govt';
          tag.title = `${info.badge}: ${(info.agencies || []).join(', ')}`;
          fundEl.appendChild(tag);
        }
        card.classList.remove('govt-hidden');
      });
    } finally {
      if (listObs) listObs.takeRecords();
      applyingList = false;
    }
  }

  window.isGovtOnlyActive = function () {
    return govtOnly;
  };

  window.resetGovtFilter = function () {
    if (!govtOnly) return;
    govtOnly = false;
    const btn = document.getElementById('govtToggleBtn');
    if (btn) btn.classList.remove('active');
    window.dispatchEvent(new CustomEvent('fys:govt-filter-changed', { detail: { active: false } }));
  };

  function injectGovtFilterButton() {
    const hiringBtn = document.getElementById('hiringToggle');
    if (!hiringBtn || document.getElementById('govtToggleBtn')) return;
    const gmap = window.GOVT_FUNDING_MAP || {};
    const liveIds = new Set((window.TN_INITIAL_STARTUPS || []).map((s) => s.id));
    const totalGovt = Object.keys(gmap).filter((id) => liveIds.size === 0 || liveIds.has(id)).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'govtToggleBtn';
    btn.className = 'govt-filter-btn';
    btn.innerHTML = `<span>Govt Funded / PSU (${totalGovt})</span>`;
    btn.addEventListener('click', () => {
      govtOnly = !govtOnly;
      btn.classList.toggle('active', govtOnly);
      window.dispatchEvent(new CustomEvent('fys:govt-filter-changed', { detail: { active: govtOnly } }));
    });
    hiringBtn.insertAdjacentElement('afterend', btn);
  }

  function injectDigestSection() {
    const form = document.getElementById('alertsForm');
    if (!form || document.getElementById('dgSection')) return;
    const sec = document.createElement('div');
    sec.id = 'dgSection';
    sec.className = 'dg-section';
    sec.innerHTML = `
      <div class="dg-head">
        <span class="dg-title">Real-Time Live Jobs Digest (with 🏛 Govt Funding)</span>
        <div class="dg-actions">
          <button type="button" id="dgPreviewBtn" class="dg-btn primary">Preview Live Jobs</button>
          <button type="button" id="dgCopyBtn" class="dg-btn hidden">Copy List</button>
          <a id="dgMailLink" class="dg-btn hidden" href="#" style="display:inline-flex;align-items:center;text-decoration:none">Open in Mail</a>
        </div>
      </div>
      <div id="dgStatus" class="dg-status">Click <strong>Preview Live Jobs</strong> to pull real-time openings matching your selected role &amp; state directly from official career boards.</div>
      <div id="dgList" class="dg-list"></div>
    `;
    form.insertAdjacentElement('afterend', sec);

    document.getElementById('dgPreviewBtn')?.addEventListener('click', loadDigestPreview);
    document.getElementById('dgCopyBtn')?.addEventListener('click', () => {
      const txt = lastDigestRoles.map((r) =>
        `${r.title} — ${r.company} (${r.location})${r.govt ? ` [${r.govt}]` : ''}\n${r.url}${r.hiringEmail ? ` | ${r.hiringEmail}` : ''}`
      ).join('\n\n');
      navigator.clipboard?.writeText(txt).then(() => {
        const b = document.getElementById('dgCopyBtn');
        if (b) { const prev = b.textContent; b.textContent = 'Copied!'; setTimeout(() => { b.textContent = prev; }, 1200); }
      }).catch(() => {});
    });

    // Auto-preview right after subscribing (only when signed in)
    form.addEventListener('submit', () => {
      if (!window.AuthGate?.getUser?.()) return;
      setTimeout(() => loadDigestPreview(), 900);
    });
  }

  async function loadDigestPreview() {
    const statusEl = document.getElementById('dgStatus');
    const listEl = document.getElementById('dgList');
    const copyBtn = document.getElementById('dgCopyBtn');
    const mailLink = document.getElementById('dgMailLink');
    const interest = document.getElementById('alInterest')?.value || '';
    const statePref = document.getElementById('alState')?.value || 'All South India';
    const userEmail = (document.getElementById('alEmail')?.value || '').trim();

    if (statusEl) statusEl.textContent = 'Fetching real-time openings from official ATS career boards...';
    if (listEl) listEl.innerHTML = '';

    try {
      const url = `/api/live-digest?state=${encodeURIComponent(statePref)}&interest=${encodeURIComponent(interest)}`;
      const res = await fetch(url, { method: 'GET', cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not load live digest');

      lastDigestRoles = Array.isArray(data.roles) ? data.roles : [];
      const deliveryNote = data.emailDeliveryConfigured
        ? 'Automated email delivery is active for subscribed emails.'
        : 'Automated email sending is not active yet — click Open in Mail or Copy List below to save/send this list right now. (Owner: add RESEND_API_KEY in Vercel Environment Variables to enable automatic emails.)';
      if (statusEl) {
        statusEl.innerHTML = `<strong>${data.totalMatched}</strong> matching live roles (${data.govtCount} from <strong>🏛 Govt-Funded</strong> startups) out of ${data.totalLive} real-time openings.${data.stateFallback ? ' (Showing all South India matches.)' : ''} ${esc(deliveryNote)}`;
      }
      if (listEl) {
        listEl.innerHTML = lastDigestRoles.map((r) => `
          <div class="dg-item">
            <div class="dg-item-main">
              <span class="dg-role-title">${esc(r.title)}</span>
              <span class="dg-role-meta"><strong>${esc(r.company)}</strong> · ${esc(r.location)} (${esc(r.state)})${r.hiringEmail ? ` · ${esc(r.hiringEmail)}` : ''}</span>
              ${r.govt ? `<span class="dg-govt-note">🏛 ${esc(r.govt)}</span>` : ''}
            </div>
            <a class="dg-apply-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Apply ↗</a>
          </div>
        `).join('');
      }
      if (copyBtn) copyBtn.classList.toggle('hidden', !lastDigestRoles.length);
      if (mailLink && lastDigestRoles.length) {
        const subject = encodeURIComponent(`Find Your Startup: ${lastDigestRoles.length} Live Deep-Tech Jobs (${statePref})`);
        const bodyTxt = encodeURIComponent(lastDigestRoles.slice(0, 12).map((r) =>
          `${r.title} — ${r.company} (${r.location})${r.govt ? ` [${r.govt}]` : ''}\n${r.url}`
        ).join('\n\n'));
        mailLink.href = `mailto:${encodeURIComponent(userEmail)}?subject=${subject}&body=${bodyTxt}`;
        mailLink.classList.remove('hidden');
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `Could not fetch live digest right now (${err.message}). Try again shortly.`;
    }
  }

  function boot() {
    injectGovtFilterButton();
    injectDigestSection();
    applyDrawerGovt();
    applyListGovt();

    const drawerEl = document.getElementById('drawerContent');
    if (drawerEl) {
      drawerObs = new MutationObserver(applyDrawerGovt);
      drawerObs.observe(drawerEl, { childList: true });
    }
    const listEl = document.getElementById('startupList');
    if (listEl) {
      listObs = new MutationObserver(applyListGovt);
      listObs.observe(listEl, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

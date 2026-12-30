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

    // Subscription status & next scheduled delivery banner above the form
    if (!document.getElementById('alSubStatusBanner')) {
      const banner = document.createElement('div');
      banner.id = 'alSubStatusBanner';
      banner.className = 'al-sub-banner';
      banner.innerHTML = `<span class="al-sub-text">Loading alert status &amp; next weekly delivery...</span>`;
      form.insertAdjacentElement('beforebegin', banner);
    }

    const sec = document.createElement('div');
    sec.id = 'dgSection';
    sec.className = 'dg-section';
    sec.innerHTML = `
      <div class="dg-head">
        <span class="dg-title">Weekly Jobs Preview (Last 7 Days + Unknown Date)</span>
        <div class="dg-actions">
          <button type="button" id="dgPreviewBtn" class="dg-btn primary">Preview Weekly Jobs</button>
          <button type="button" id="dgCopyBtn" class="dg-btn hidden">Copy List</button>
          <a id="dgMailLink" class="dg-btn hidden" href="#" style="display:inline-flex;align-items:center;text-decoration:none">Open in Mail</a>
        </div>
      </div>
      <div id="dgStatus" class="dg-status">Click <strong>Preview Weekly Jobs</strong> to check openings posted in the last 7 days matching your selected role &amp; state. Expired and duplicate listings are excluded; unknown posting dates are clearly flagged.</div>
      <div id="dgList" class="dg-list"></div>
      <details id="dgOwnerPanel" class="dg-owner-panel">
        <summary class="dg-owner-summary">Owner controls (test email &amp; delivery logs)</summary>
        <div class="dg-owner-body">
          <input id="dgAdminKey" class="dg-owner-input" type="password" autocomplete="off" placeholder="ADMIN_EXPORT_KEY (never stored)" />
          <div class="dg-owner-row">
            <input id="dgTestTo" class="dg-owner-input" type="email" autocomplete="off" placeholder="Test recipient email (single address)" />
            <button type="button" id="dgSendTestBtn" class="dg-btn primary">Send Test Email</button>
          </div>
          <div class="dg-actions">
            <button type="button" id="dgLoadLogsBtn" class="dg-btn">View Delivery Logs</button>
          </div>
          <div id="dgOwnerStatus" class="dg-status hidden"></div>
          <div id="dgLogsList" class="dg-logs-list"></div>
        </div>
      </details>
    `;
    form.insertAdjacentElement('afterend', sec);

    document.getElementById('dgPreviewBtn')?.addEventListener('click', loadDigestPreview);
    document.getElementById('dgSendTestBtn')?.addEventListener('click', sendOwnerTestEmail);
    document.getElementById('dgLoadLogsBtn')?.addEventListener('click', loadOwnerLogs);
    document.getElementById('dgCopyBtn')?.addEventListener('click', () => {
      const txt = lastDigestRoles.map((r) =>
        `${r.title} — ${r.company} (${r.location}) [${r.dateStatus === 'fresh' ? `Posted ${r.postingDateLabel}` : 'Posting date unknown'}]${r.govt ? ` [${r.govt}]` : ''}\n${r.url}${r.hiringEmail ? ` | ${r.hiringEmail}` : ''}`
      ).join('\n\n');
      navigator.clipboard?.writeText(txt).then(() => {
        const b = document.getElementById('dgCopyBtn');
        if (b) { const prev = b.textContent; b.textContent = 'Copied!'; setTimeout(() => { b.textContent = prev; }, 1200); }
      }).catch(() => {});
    });

    document.getElementById('alertsBtn')?.addEventListener('click', () => {
      setTimeout(loadAlertStatus, 80);
    });

    // Refresh status & preview after subscribing (only when signed in)
    form.addEventListener('submit', () => {
      if (!window.AuthGate?.getUser?.()) return;
      setTimeout(() => {
        loadAlertStatus();
        loadDigestPreview();
      }, 900);
    });
  }

  async function loadAlertStatus() {
    const banner = document.getElementById('alSubStatusBanner');
    if (!banner) return;
    try {
      const res = await fetch('/api/live-digest?action=status', { credentials: 'same-origin', cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not load status');

      const nextText = data.schedule?.display || 'Mondays at 9:00 AM IST';
      let badgeCls = 'none';
      let badgeLabel = 'Not subscribed';
      if (data.confirmed) {
        badgeCls = 'ok';
        badgeLabel = 'Confirmed · Active';
      } else if (data.subscribed) {
        badgeCls = 'warn';
        badgeLabel = 'Pending email confirmation';
      }

      const deliveryBadge = data.emailDeliveryConfigured
        ? '<span class="al-chip ok">Email delivery ready</span>'
        : '<span class="al-chip warn">Resend not configured</span>';

      const lastText = data.lastDeliveredAt
        ? ` · Last sent: ${esc(new Date(data.lastDeliveredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }))}`
        : '';

      if (data.subscribed) {
        const roleSel = document.getElementById('alInterest');
        const stateSel = document.getElementById('alState');
        if (roleSel && data.interest) roleSel.value = data.interest;
        if (stateSel && data.state) stateSel.value = data.state;
      }

      banner.innerHTML = `
        <div class="al-sub-top">
          <span class="al-chip ${badgeCls}">${esc(badgeLabel)}</span>
          ${deliveryBadge}
        </div>
        <div class="al-sub-meta">
          Next weekly email: <strong>${esc(nextText)}</strong>${lastText}
        </div>
      `;
    } catch {
      banner.innerHTML = `<span class="al-sub-text">Weekly schedule: <strong>Every Monday at 9:00 AM IST</strong></span>`;
    }
  }

  async function loadDigestPreview() {
    const statusEl = document.getElementById('dgStatus');
    const listEl = document.getElementById('dgList');
    const copyBtn = document.getElementById('dgCopyBtn');
    const mailLink = document.getElementById('dgMailLink');
    const interest = document.getElementById('alInterest')?.value || '';
    const statePref = document.getElementById('alState')?.value || 'All South India';
    const userEmail = (document.getElementById('alEmail')?.value || '').trim();

    if (statusEl) statusEl.textContent = 'Checking official ATS career boards for roles posted in the last 7 days...';
    if (listEl) listEl.innerHTML = '';

    try {
      const url = `/api/live-digest?state=${encodeURIComponent(statePref)}&interest=${encodeURIComponent(interest)}`;
      const res = await fetch(url, { method: 'GET', cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not load weekly digest');

      lastDigestRoles = Array.isArray(data.roles) ? data.roles : [];
      const deliveryNote = data.emailDeliveryConfigured
        ? `Automatic delivery scheduled for ${data.schedule?.display || 'Mondays at 9:00 AM IST'}.`
        : 'Automatic email sending is not configured yet (owner must set RESEND_API_KEY in Vercel).';
      if (statusEl) {
        statusEl.innerHTML = `<strong>${data.freshCount}</strong> posted in last ${data.windowDays || 7} days · <strong>${data.unknownDateCount}</strong> unknown posting date · ${data.expiredExcluded || 0} expired &amp; ${data.duplicatesRemoved || 0} duplicate excluded. ${esc(deliveryNote)}`;
      }
      if (listEl) {
        if (!lastDigestRoles.length) {
          listEl.innerHTML = `<div class="dg-status">No matching fresh openings found for <strong>${esc(interest || 'All Roles')}</strong> · <strong>${esc(statePref)}</strong> right now. Try selecting <strong>All South India</strong>.</div>`;
        } else {
          listEl.innerHTML = lastDigestRoles.map((r) => {
            const isUnknown = r.dateStatus !== 'fresh';
            const datePill = isUnknown
              ? `<span class="dg-date-pill unknown">⚠ Posting date unknown</span>`
              : `<span class="dg-date-pill fresh">Posted ${esc(r.postingDateLabel)}</span>`;
            return `
              <div class="dg-item">
                <div class="dg-item-main">
                  <span class="dg-role-title">${esc(r.title)}</span>
                  <span class="dg-role-meta"><strong>${esc(r.company)}</strong> · ${esc(r.location)} (${esc(r.state)})${r.hiringEmail ? ` · ${esc(r.hiringEmail)}` : ''}</span>
                  <div class="dg-pill-line">${datePill}${r.govt ? `<span class="dg-govt-note">🏛 ${esc(r.govt)}</span>` : ''}</div>
                </div>
                <a class="dg-apply-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Apply ↗</a>
              </div>
            `;
          }).join('');
        }
      }
      if (copyBtn) copyBtn.classList.toggle('hidden', !lastDigestRoles.length);
      if (mailLink && lastDigestRoles.length) {
        const subject = encodeURIComponent(`Find Your Startup: ${lastDigestRoles.length} Weekly Deep-Tech Jobs (${statePref})`);
        const bodyTxt = encodeURIComponent(lastDigestRoles.slice(0, 12).map((r) =>
          `${r.title} — ${r.company} (${r.location}) [${r.dateStatus === 'fresh' ? `Posted ${r.postingDateLabel}` : 'Posting date unknown'}]${r.govt ? ` [${r.govt}]` : ''}\n${r.url}`
        ).join('\n\n'));
        mailLink.href = `mailto:${encodeURIComponent(userEmail)}?subject=${subject}&body=${bodyTxt}`;
        mailLink.classList.remove('hidden');
      } else if (mailLink) {
        mailLink.classList.add('hidden');
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `Could not fetch weekly preview right now (${err.message}). Try again shortly.`;
    }
  }

  async function sendOwnerTestEmail() {
    const adminKey = (document.getElementById('dgAdminKey')?.value || '').trim();
    const to = (document.getElementById('dgTestTo')?.value || '').trim();
    const statusEl = document.getElementById('dgOwnerStatus');
    const interest = document.getElementById('alInterest')?.value || '';
    const statePref = document.getElementById('alState')?.value || 'All South India';
    if (!statusEl) return;
    statusEl.classList.remove('hidden');
    if (!adminKey) {
      statusEl.textContent = 'Enter ADMIN_EXPORT_KEY first.';
      return;
    }
    if (!to) {
      statusEl.textContent = 'Enter a single test recipient email address.';
      return;
    }
    statusEl.textContent = 'Sending test email...';
    try {
      const res = await fetch('/api/live-digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({ action: 'test', to, state: statePref, interest }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        statusEl.textContent = data?.error || `Failed (HTTP ${res.status})`;
        return;
      }
      statusEl.textContent = data.message || `Test email sent to ${data.toMasked || to}.`;
    } catch (err) {
      statusEl.textContent = `Network error: ${err.message}`;
    }
  }

  async function loadOwnerLogs() {
    const adminKey = (document.getElementById('dgAdminKey')?.value || '').trim();
    const statusEl = document.getElementById('dgOwnerStatus');
    const logsEl = document.getElementById('dgLogsList');
    if (!statusEl || !logsEl) return;
    statusEl.classList.remove('hidden');
    logsEl.innerHTML = '';
    if (!adminKey) {
      statusEl.textContent = 'Enter ADMIN_EXPORT_KEY first.';
      return;
    }
    statusEl.textContent = 'Loading delivery logs...';
    try {
      const res = await fetch('/api/live-digest?action=logs', {
        method: 'GET',
        headers: { 'x-admin-key': adminKey },
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        statusEl.textContent = data?.error || `Failed (HTTP ${res.status})`;
        return;
      }
      statusEl.textContent = `Confirmed subscribers: ${data.confirmedSubscriberCount} · Email configured: ${data.emailDeliveryConfigured ? 'Yes' : 'No'} · Next run: ${data.schedule?.display || '—'}`;
      const runs = Array.isArray(data.runs) ? data.runs : [];
      if (!runs.length) {
        logsEl.innerHTML = `<div class="dg-status">No delivery runs recorded yet.</div>`;
        return;
      }
      logsEl.innerHTML = runs.map((r) => `
        <div class="dg-log-row">
          <strong>${esc(r.status || 'unknown')}</strong> · ${esc(r.source || 'schedule')} · ${esc(r.generatedAt || '')}<br />
          Sent: ${r.sentCount ?? 0} · Skipped dup: ${r.skippedDuplicateCount ?? 0} · Failed: ${r.failedCount ?? 0}${r.error ? ` · ${esc(r.error)}` : ''}
        </div>
      `).join('');
    } catch (err) {
      statusEl.textContent = `Network error: ${err.message}`;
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

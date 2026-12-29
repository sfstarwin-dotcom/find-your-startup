/* ==========================================================================
   Unified Hiring Hub — Find Your Startup (Top-Bar Segment)
   Consolidates ALL real hiring data directly from startups' own websites:
   1. Live Openings (real-time ATS sync + verified official-site snapshots)
   2. Hiring Emails Directory (only real, publicly published emails)
   3. All Startups' Careers Portals (all 306 South India deep-tech entries)
   ========================================================================== */
(function () {
  const ui = {
    query: '',
    scope: 'live', // 'live' | 'emails' | 'all'
    stateName: 'all',
    sector: 'all',
    entityType: 'all', // 'all' | 'startup' | 'company'
    dept: 'all',
    emailKindFilter: 'all', // 'all' | 'hiring'
    showAll: false,
    getStartups: () => window.TN_INITIAL_STARTUPS || [],
    onApply: null,
    onJumpStartup: null,
    showToast: (m) => console.log(m),
  };

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safeUrl(url) {
    const val = String(url ?? '').trim();
    return /^(https?:\/\/|mailto:)/i.test(val) ? esc(val) : '#';
  }

  function getSectorMeta(id) {
    return (window.TN_SECTORS || []).find(s => s.id === id) || { id, label: id, short: id, color: '#2563EB', soft: '#DBEAFE' };
  }

  function getContact(s) {
    const c = window.CONTACTS_MAP?.[s.id];
    const e = window.VERIFIED_EMAIL_MAP?.[s.id];
    const raw = `${c?.companyEmail || ''} ${s.applyEmail || ''} ${e?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`;
    const m = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = c?.companyEmail || s.applyEmail || e?.email || (m ? m[0] : '');
    const kind = c?.companyEmailKind || s.applyEmailKind || e?.kind || (email ? 'Official' : '');
    const isDedicated = /career|hr|job|talent|join|people|hiring|recruit|resume|humancapital/i.test(kind + ' ' + email.split('@')[0]);
    const ceo = s.ceo || c?.ceo || '';
    const ceoEmail = s.ceoEmail || c?.ceoEmail || '';
    return { email, kind, isDedicated, ceo, ceoEmail };
  }

  function getBoardUrl(s, liveData) {
    const candidate = liveData?.boardUrl || (/^https?:\/\//i.test(String(s.careers || '')) ? s.careers : s.website);
    return safeUrl(candidate);
  }

  function buildData(startups) {
    const liveMap = window.LIVE_ROLES_MAP || {};
    const resume = window.ResumeApply?.getStoredResume?.() || null;
    const liveEntries = [];
    const startupIdsWithLive = new Set();

    startups.forEach(s => {
      const ld = liveMap[s.id];
      if (!ld || !Array.isArray(ld.roles) || !ld.roles.length) return;
      startupIdsWithLive.add(s.id);
      const contact = getContact(s);
      const boardUrl = getBoardUrl(s, ld);
      ld.roles.forEach((r, idx) => {
        const fit = resume && window.ResumeApply?.evaluateFit
          ? window.ResumeApply.evaluateFit(resume, s, r)
          : null;
        liveEntries.push({
          kind: 'live',
          startup: s,
          role: r,
          roleIdx: idx,
          title: r.title,
          location: r.location || s.city,
          exp: r.exp || '',
          dept: r.dept || getSectorMeta(s.sector).short,
          boardUrl: safeUrl(r.url) !== '#' ? safeUrl(r.url) : boardUrl,
          source: ld.source || 'Official website',
          liveSynced: Boolean(ld.liveSynced),
          contact,
          fit,
        });
      });
    });

    const companyEntries = startups.map(s => {
      const ld = liveMap[s.id] || null;
      const contact = getContact(s);
      const boardUrl = getBoardUrl(s, ld);
      const fit = resume && window.ResumeApply?.evaluateFit
        ? window.ResumeApply.evaluateFit(resume, s, null)
        : null;
      return {
        kind: 'company',
        startup: s,
        role: null,
        title: s.name,
        rolesText: (s.roles || '').trim(),
        location: s.city,
        dept: getSectorMeta(s.sector).short,
        boardUrl,
        source: ld?.source || (s.officialDomain ? `${s.officialDomain}` : 'Official website'),
        liveSynced: Boolean(ld?.liveSynced),
        liveCount: ld?.roles?.length || 0,
        contact,
        fit,
      };
    });

    const emailEntries = companyEntries.filter(c => Boolean(c.contact.email));

    return { liveEntries, companyEntries, emailEntries, startupIdsWithLive, resume };
  }

  function open(opts = {}) {
    if (typeof opts.getStartups === 'function') ui.getStartups = opts.getStartups;
    if (typeof opts.onApply === 'function') ui.onApply = opts.onApply;
    if (typeof opts.onJumpStartup === 'function') ui.onJumpStartup = opts.onJumpStartup;
    if (typeof opts.showToast === 'function') ui.showToast = opts.showToast;
    if (opts.query !== undefined) ui.query = opts.query;
    if (opts.sector) ui.sector = opts.sector;
    if (opts.stateName) ui.stateName = opts.stateName;
    if (opts.scope) ui.scope = opts.scope;

    const backdrop = document.getElementById('jobsBackdrop');
    if (!backdrop) return;
    render();
    backdrop.classList.remove('hidden');
    setTimeout(() => document.getElementById('jbSearchInput')?.focus(), 50);
  }

  function close() {
    const backdrop = document.getElementById('jobsBackdrop');
    if (backdrop) backdrop.classList.add('hidden');
  }

  function formatSyncLabel() {
    if (window.LIVE_ROLES_SYNCED_AT) {
      try {
        const d = new Date(window.LIVE_ROLES_SYNCED_AT);
        return `Synced ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } catch (_) {}
    }
    return `Snapshot ${window.LIVE_ROLES_UPDATED || '2026-12-29'}`;
  }

  function render() {
    const body = document.getElementById('jobsBody');
    const titleEl = document.getElementById('jobsTitle');
    const subEl = document.getElementById('jobsSub');
    if (!body) return;

    const startups = ui.getStartups() || [];
    const { liveEntries, companyEntries, emailEntries, startupIdsWithLive, resume } = buildData(startups);
    const dedicatedEmailCount = emailEntries.filter(c => c.contact.isDedicated).length;

    const pool = ui.scope === 'live'
      ? liveEntries
      : ui.scope === 'emails'
        ? emailEntries
        : companyEntries;

    const statesList = ['all', 'Tamil Nadu', 'Karnataka', 'Telangana', 'Kerala', 'Andhra Pradesh'];
    const sectorsList = window.TN_SECTORS || [];
    const deptSet = new Set(liveEntries.map(j => j.dept).filter(Boolean));
    const depts = ['all', ...[...deptSet].sort()];

    const q = ui.query.trim().toLowerCase();
    let filtered = pool.filter(j => {
      const s = j.startup;
      const st = s.state || 'Tamil Nadu';
      if (ui.entityType !== 'all' && (s.entityType || 'startup') !== ui.entityType) return false;
      if (ui.stateName !== 'all' && st !== ui.stateName) return false;
      if (ui.sector !== 'all' && s.sector !== ui.sector) return false;
      if (ui.scope === 'live' && ui.dept !== 'all' && j.dept !== ui.dept) return false;
      if (ui.scope === 'emails' && ui.emailKindFilter === 'hiring' && !j.contact.isDedicated) return false;
      if (q) {
        const hay = [
          j.title, j.location, j.dept, j.exp || '', j.rolesText || '', j.source,
          s.name, s.city, s.area, st, s.product || '', s.newTech || '',
          j.contact.email, j.contact.ceo,
          getSectorMeta(s.sector).label, ...(s.skills || [])
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (ui.scope === 'live') {
      filtered.sort((a, b) => (b.liveSynced ? 1 : 0) - (a.liveSynced ? 1 : 0) || a.startup.name.localeCompare(b.startup.name));
    } else {
      filtered.sort((a, b) => (b.liveCount - a.liveCount) || ((b.contact.isDedicated ? 2 : b.contact.email ? 1 : 0) - (a.contact.isDedicated ? 2 : a.contact.email ? 1 : 0)) || a.startup.name.localeCompare(b.startup.name));
    }

    if (titleEl) titleEl.textContent = 'Hiring Hub — Live Roles & Direct Emails';
    if (subEl) {
      subEl.textContent = `Real openings pulled from startups’ own official websites & ATS APIs + ${emailEntries.length} verified hiring/contact emails.`;
    }

    const syncedBoardsCount = Object.values(window.LIVE_ROLES_MAP || {}).filter(x => x?.liveSynced).length;
    const visible = ui.showAll ? filtered : filtered.slice(0, 120);

    body.innerHTML = `
      <div class="hh-kpi-strip">
        <div class="hh-kpi"><span class="hh-kpi-val">${liveEntries.length}</span><span class="hh-kpi-lbl">Verified Live Roles</span></div>
        <div class="hh-kpi"><span class="hh-kpi-val">${syncedBoardsCount}</span><span class="hh-kpi-lbl">Live-Synced ATS Boards</span></div>
        <div class="hh-kpi"><span class="hh-kpi-val">${emailEntries.length}</span><span class="hh-kpi-lbl">Verified Emails (${dedicatedEmailCount} HR)</span></div>
        <div class="hh-kpi"><span class="hh-kpi-val">${startupIdsWithLive.size}/${startups.length}</span><span class="hh-kpi-lbl">${esc(formatSyncLabel())}</span></div>
      </div>

      <div class="jb-scope-row">
        <button type="button" class="jb-scope-btn ${ui.scope === 'live' ? 'active' : ''}" data-jb-scope="live">
          <span class="lr-dot"></span> Live Openings (${liveEntries.length})
        </button>
        <button type="button" class="jb-scope-btn ${ui.scope === 'emails' ? 'active' : ''}" data-jb-scope="emails">
          Hiring Emails (${emailEntries.length})
        </button>
        <button type="button" class="jb-scope-btn ${ui.scope === 'all' ? 'active' : ''}" data-jb-scope="all">
          All Portals (${companyEntries.length})
        </button>
        <span class="jb-fit-hint">Direct Careers Page &amp; verified HR emails · zero guessed addresses</span>
      </div>

      <div class="jb-toolbar">
        <input id="jbSearchInput" class="pl-search" type="search" placeholder="Search role, company, email, city, skill (Embedded, FPGA, ROS, AI, BMS)..." value="${esc(ui.query)}" />
        <select id="jbEntitySel" class="mini-select jb-sel" aria-label="Filter by segment">
          <option value="all" ${ui.entityType === 'all' ? 'selected' : ''}>Startups &amp; Companies</option>
          <option value="startup" ${ui.entityType === 'startup' ? 'selected' : ''}>Startups only</option>
          <option value="company" ${ui.entityType === 'company' ? 'selected' : ''}>Companies only</option>
        </select>
        <select id="jbStateSel" class="mini-select jb-sel" aria-label="Filter by state">
          ${statesList.map(st => `<option value="${esc(st)}" ${ui.stateName === st ? 'selected' : ''}>${st === 'all' ? 'All States' : esc(st)}</option>`).join('')}
        </select>
        <select id="jbSectorSel" class="mini-select jb-sel" aria-label="Filter by sector">
          <option value="all" ${ui.sector === 'all' ? 'selected' : ''}>All Sectors</option>
          ${sectorsList.map(sec => `<option value="${esc(sec.id)}" ${ui.sector === sec.id ? 'selected' : ''}>${esc(sec.label)}</option>`).join('')}
        </select>
        ${ui.scope === 'live' ? `
          <select id="jbDeptSel" class="mini-select jb-sel" aria-label="Filter by department">
            ${depts.map(d => `<option value="${esc(d)}" ${ui.dept === d ? 'selected' : ''}>${d === 'all' ? 'All Depts' : esc(d)}</option>`).join('')}
          </select>
        ` : ui.scope === 'emails' ? `
          <select id="jbEmailKindSel" class="mini-select jb-sel" aria-label="Filter email type">
            <option value="all" ${ui.emailKindFilter === 'all' ? 'selected' : ''}>All Emails</option>
            <option value="hiring" ${ui.emailKindFilter === 'hiring' ? 'selected' : ''}>Dedicated HR / Careers</option>
          </select>
        ` : ''}
      </div>

      <div class="jb-quick-chips">
        ${['Embedded', 'Firmware', 'Hardware', 'FPGA', 'ASIC', 'Robotics', 'ROS', 'RF', 'BMS', 'AI', 'Biotech', 'Intern'].map(k =>
          `<button type="button" class="jb-chip ${q === k.toLowerCase() ? 'active' : ''}" data-jb-chip="${k}">${k}</button>`
        ).join('')}
        ${(q || ui.entityType !== 'all' || ui.stateName !== 'all' || ui.sector !== 'all' || ui.dept !== 'all' || ui.emailKindFilter !== 'all') ? `<button type="button" id="jbResetBtn" class="jb-chip reset">Reset</button>` : ''}
      </div>

      <div class="jb-count-line">
        Showing <strong>${visible.length}</strong> of <strong>${filtered.length}</strong> ${ui.scope === 'live' ? 'verified live openings' : ui.scope === 'emails' ? 'entries with verified published emails' : 'South India deep-tech entries'}
        ${filtered.length > 120 && !ui.showAll ? ` — <button type="button" id="jbShowAllBtn" class="text-link" style="font-weight:700">Show all ${filtered.length}</button>` : ''}
      </div>

      <div class="jb-list">
        ${visible.length ? visible.map((j, i) => ui.scope === 'live' ? renderLiveCard(j, i) : renderCompanyCard(j, i)).join('') : `<div class="empty-state">No matches. Try switching tabs or clearing filters.</div>`}
      </div>
    `;

    // Bind events
    body.querySelectorAll('[data-jb-scope]').forEach(btn => {
      btn.addEventListener('click', () => { ui.scope = btn.dataset.jbScope; ui.dept = 'all'; ui.showAll = false; render(); });
    });
    document.getElementById('jbShowAllBtn')?.addEventListener('click', () => {
      ui.showAll = true;
      render();
    });
    const searchEl = document.getElementById('jbSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        ui.query = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const next = document.getElementById('jbSearchInput');
        if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      });
    }
    document.getElementById('jbEntitySel')?.addEventListener('change', (e) => { ui.entityType = e.target.value; render(); });
    document.getElementById('jbStateSel')?.addEventListener('change', (e) => { ui.stateName = e.target.value; render(); });
    document.getElementById('jbSectorSel')?.addEventListener('change', (e) => { ui.sector = e.target.value; render(); });
    document.getElementById('jbDeptSel')?.addEventListener('change', (e) => { ui.dept = e.target.value; render(); });
    document.getElementById('jbEmailKindSel')?.addEventListener('change', (e) => { ui.emailKindFilter = e.target.value; render(); });
    document.getElementById('jbResetBtn')?.addEventListener('click', () => {
      ui.query = ''; ui.entityType = 'all'; ui.stateName = 'all'; ui.sector = 'all'; ui.dept = 'all'; ui.emailKindFilter = 'all'; render();
    });
    body.querySelectorAll('[data-jb-chip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const kw = btn.dataset.jbChip;
        ui.query = ui.query.trim().toLowerCase() === kw.toLowerCase() ? '' : kw;
        render();
      });
    });
    body.querySelectorAll('[data-jb-copy-email]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const em = btn.dataset.jbCopyEmail;
        navigator.clipboard?.writeText(em).then(
          () => ui.showToast(`Copied ${em}`),
          () => ui.showToast(em)
        );
      });
    });
    body.querySelectorAll('[data-jb-apply]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = visible[Number(btn.dataset.jbApply)];
        if (!item) return;
        close();
        if (ui.onApply) ui.onApply(item.startup, item.role || null);
      });
    });
    body.querySelectorAll('[data-jb-map]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.jbMap;
        close();
        if (ui.onJumpStartup) ui.onJumpStartup(sid);
      });
    });
  }

  function renderLiveCard(j, i) {
    const sec = getSectorMeta(j.startup.sector);
    const yr = j.startup.founded || window.FOUNDED_YEARS_MAP?.[j.startup.id] || null;
    const gi = j.startup.govtInfo || window.GOVT_FUNDING_MAP?.[j.startup.id] || null;
    const em = j.contact.email;
    const mailHref = em ? `mailto:${em}?subject=${encodeURIComponent(`Application: ${j.title} — ${j.startup.name}`)}` : '';
    return `
      <article class="jb-card is-live">
        <div class="jb-card-main">
          <div class="jb-card-top">
            ${j.liveSynced ? `<span class="lr-synced-badge">LIVE SYNCED</span>` : `<span class="jb-kind-pill live">OFFICIAL SITE</span>`}
            <span class="badge" style="background:${sec.soft};color:${sec.color};font-size:10px">${esc(sec.short)}</span>
            ${yr ? `<span class="hh-year-tag">Est. ${yr}</span>` : ''}
            ${gi ? `<span class="govt-badge-pill ${gi.type === 'PSU' ? 'psu' : ''}" title="${esc((gi.agencies || []).join(' · '))}">🏛 ${esc(gi.badge)}</span>` : ''}
            ${j.dept ? `<span class="lr-dept-chip">${esc(j.dept)}</span>` : ''}
          </div>
          <h4 class="jb-title">${esc(j.title)}</h4>
          <div class="jb-meta">
            <strong>${esc(j.startup.name)}</strong>
            <span>·</span>
            <span>${esc(j.location)}</span>
            ${j.exp ? `<span>· ${esc(j.exp)}</span>` : ''}
            <span>· ${esc(j.source)}</span>
          </div>
          ${em ? `
            <div class="hh-email-inline">
              <span class="hh-em-tag ${j.contact.isDedicated ? 'hr' : ''}">${esc(j.contact.kind || 'Email')}</span>
              <a class="hh-em-addr" href="${esc(mailHref)}" style="text-decoration:none">${esc(em)}</a>
              <button type="button" class="hh-copy-btn" data-jb-copy-email="${esc(em)}">Copy</button>
            </div>
          ` : ''}
        </div>
        <div class="jb-card-actions">
          ${j.boardUrl !== '#' ? `<a class="hh-btn-career" href="${j.boardUrl}" target="_blank" rel="noopener noreferrer">Careers Page ↗</a>` : ''}
          <div class="jb-sub-actions">
            ${mailHref ? `<a class="hh-btn-mailto" href="${esc(mailHref)}">${j.contact.isDedicated ? 'Email HR ✉' : 'Email ✉'}</a>` : ''}
            <button type="button" class="rlc-btn" data-jb-map="${esc(j.startup.id)}">On Map</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCompanyCard(j, i) {
    const sec = getSectorMeta(j.startup.sector);
    const yr = j.startup.founded || window.FOUNDED_YEARS_MAP?.[j.startup.id] || null;
    const gi = j.startup.govtInfo || window.GOVT_FUNDING_MAP?.[j.startup.id] || null;
    const em = j.contact.email;
    const mailHref = em ? `mailto:${em}?subject=${encodeURIComponent(`Application / Inquiry — ${j.startup.name}`)}` : '';
    return `
      <article class="jb-card ${j.liveCount ? 'is-live' : ''}">
        <div class="jb-card-main">
          <div class="jb-card-top">
            ${j.liveCount ? `<span class="jb-kind-pill live">${j.liveCount} LIVE</span>` : ''}
            <span class="badge" style="background:${sec.soft};color:${sec.color};font-size:10px">${esc(sec.short)}</span>
            ${yr ? `<span class="hh-year-tag">Est. ${yr}</span>` : ''}
            ${gi ? `<span class="govt-badge-pill ${gi.type === 'PSU' ? 'psu' : ''}" title="${esc((gi.agencies || []).join(' · '))}">🏛 ${esc(gi.badge)}</span>` : ''}
            <span class="lr-dept-chip">${esc(j.startup.state || 'Tamil Nadu')}</span>
            <span class="lr-dept-chip">${esc(j.startup.city)}</span>
          </div>
          <h4 class="jb-title">${esc(j.startup.name)}</h4>
          ${j.rolesText ? `<div class="jb-meta">${esc(j.rolesText)}</div>` : ''}
          ${em ? `
            <div class="hh-email-inline">
              <span class="hh-em-tag ${j.contact.isDedicated ? 'hr' : ''}">${esc(j.contact.kind || 'Email')}</span>
              <a class="hh-em-addr" href="${esc(mailHref)}" style="text-decoration:none">${esc(em)}</a>
              <button type="button" class="hh-copy-btn" data-jb-copy-email="${esc(em)}">Copy</button>
            </div>
          ` : `<div class="hh-no-email">No public HR email published — apply via Careers Page</div>`}
        </div>
        <div class="jb-card-actions">
          ${j.boardUrl !== '#' ? `<a class="hh-btn-career" href="${j.boardUrl}" target="_blank" rel="noopener noreferrer">Careers Page ↗</a>` : ''}
          <div class="jb-sub-actions">
            ${mailHref ? `<a class="hh-btn-mailto" href="${esc(mailHref)}">${j.contact.isDedicated ? 'Email HR ✉' : 'Email ✉'}</a>` : ''}
            <button type="button" class="rlc-btn" data-jb-map="${esc(j.startup.id)}">On Map</button>
          </div>
        </div>
      </article>
    `;
  }

  window.JobsHub = {
    open,
    close,
    getLiveRoleCount: () => {
      const m = window.LIVE_ROLES_MAP || {};
      return Object.values(m).reduce((sum, entry) => sum + (entry?.roles?.length || 0), 0);
    },
  };
})();
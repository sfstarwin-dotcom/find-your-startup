/* ==========================================================================
   Unified Hiring Hub — Find Your Startup (Top-Bar Segment)
   Consolidates hiring data directly from startups' official websites & ATS APIs:
   1. Live Openings (clearly separating live-synced ATS vs historical snapshots)
   2. Hiring & Official Contact Emails (zero guessed addresses; sales != HR)
   3. All Organizations' Careers Portals
   ========================================================================== */
(function () {
  const SOUTH_INDIA_LOC_RX = /chennai|bengaluru|bangalore|hyderabad|kochi|cochin|trivandrum|thiruvananthapuram|coimbatore|hosur|mysuru|mysore|madurai|trichy|tiruchirappalli|salem|erode|vellore|ranipet|hoskote|visakhapatnam|vizag|vijayawada|tirupati|mangaluru|mangalore|hubballi|hubli|belagavi|kozhikode|calicut|thrissur|kannur|kollam|thanjavur|karur|tenkasi|nagercoil|kanyakumari|warangal|secunderabad|sriharikota|siruseri|guindy|taramani|whitefield|indiranagar|koramangala|hsr|bommasandra|peenya|jigani|electronic city|gachibowli|hitech|madhapur|raidurg|kakkanad|technopark|infopark|tamil nadu|karnataka|telangana|kerala|andhra|\bap\b|\bka\b|\bkl\b|\btn\b|\bts\b|south india/i;

  const ui = {
    query: '',
    scope: 'live', // 'live' | 'emails' | 'all'
    stateName: 'all',
    jobLoc: 'south', // 'south' | 'all' (separates role location from org state)
    sourceKind: 'all', // 'all' | 'synced' | 'snapshot'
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

  function isSouthIndiaRoleLocation(loc) {
    return SOUTH_INDIA_LOC_RX.test(String(loc || ''));
  }

  function getContact(s) {
    const c = window.CONTACTS_MAP?.[s.id];
    const e = window.VERIFIED_EMAIL_MAP?.[s.id];
    const raw = `${c?.companyEmail || ''} ${s.applyEmail || ''} ${e?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`;
    const m = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = c?.companyEmail || s.applyEmail || e?.email || (m ? m[0] : '');
    const rawKind = c?.companyEmailKind || s.applyEmailKind || e?.kind || (email ? 'Official Contact' : '');
    const localPart = (email.split('@')[0] || '').toLowerCase();
    const isSalesOrSupport = /^(sales|support|marketing|enquiries|enquiry|info|hello|contact|admin|business|care|team|communications?)$/.test(localPart);
    const isDedicated = !isSalesOrSupport && /career|hr|job|talent|join|people|hiring|recruit|resume|humancapital/i.test(`${rawKind} ${localPart}`);
    const kind = isDedicated ? (rawKind || 'Careers / HR') : (isSalesOrSupport && !/sales|support|marketing/i.test(rawKind) ? (localPart === 'sales' ? 'Official Contact (Sales)' : 'Official Contact') : rawKind);
    const ceo = s.ceo || c?.ceo || '';
    const ceoEmail = s.ceoEmail || c?.ceoEmail || '';
    return { email, kind, isDedicated, ceo, ceoEmail };
  }

  function isRealCareersUrl(url, website) {
    const cand = String(url || '').trim();
    if (!/^https?:\/\//i.test(cand)) return false;
    if (/zohorecruit|keka\.com|workable\.com|ashbyhq\.com|freshteam\.com|mynexthire|kula\.ai|lever\.co|greenhouse\.io|instahyre\.com|wellfound\.com|smartrecruiters|bamboohr|darwinbox|linkedin\.com\/company\/.*\/jobs/i.test(cand)) return true;
    try {
      const pc = new URL(cand);
      const pw = /^https?:\/\//i.test(String(website || '')) ? new URL(website) : null;
      const hostC = pc.hostname.toLowerCase().replace(/^www\./, '');
      const hostW = pw ? pw.hostname.toLowerCase().replace(/^www\./, '') : '';
      const pathC = pc.pathname.replace(/\/+$/, '').toLowerCase();
      if (hostC && hostW && hostC !== hostW && /career|job|hiring|join|talent/i.test(cand)) return true;
      if (pathC && !['', '/index.html', '/home'].includes(pathC) && /career|job|hiring|join|work-with-us|opening|talent|people|position/i.test(pathC)) return true;
    } catch (_) {}
    return false;
  }

  function getBoardUrl(s, liveData) {
    const raw = liveData?.boardUrl || (/^https?:\/\//i.test(String(s.careers || '')) ? s.careers : '');
    const candidate = raw || s.website;
    return {
      url: safeUrl(candidate),
      isCareerPage: isRealCareersUrl(raw, s.website),
    };
  }

  function getSnapshotAgeDays() {
    const raw = String(window.LIVE_ROLES_UPDATED || '2026-12-28');
    const ms = Date.parse(raw);
    if (!Number.isFinite(ms)) return null;
    return Math.max(0, Math.floor((Date.now() - ms) / (1000 * 60 * 60 * 24)));
  }

  function formatSyncLabel() {
    if (window.LIVE_ROLES_SYNCED_AT) {
      try {
        const d = new Date(window.LIVE_ROLES_SYNCED_AT);
        return `Synced ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } catch (_) {}
    }
    return `Snapshot ${window.LIVE_ROLES_UPDATED || '2026-12-28'}`;
  }

  function buildData(startups) {
    const liveMap = window.LIVE_ROLES_MAP || {};
    const resume = window.ResumeApply?.getStoredResume?.() || null;
    const liveEntries = [];
    const startupIdsWithLive = new Set();

    const snapAgeDays = getSnapshotAgeDays();
    const isPotentiallyExpired = snapAgeDays !== null && snapAgeDays >= 2;
    startups.forEach(s => {
      const ld = liveMap[s.id];
      if (!ld || !Array.isArray(ld.roles) || !ld.roles.length) return;
      startupIdsWithLive.add(s.id);
      const contact = getContact(s);
      const boardInfo = getBoardUrl(s, ld);
      const boardUrl = boardInfo.url;
      const isCareerPage = boardInfo.isCareerPage;
      const isSynced = Boolean(ld.liveSynced);
      const updatedLabel = isSynced
        ? formatSyncLabel()
        : `Snapshot ${window.LIVE_ROLES_UPDATED || '2026-12-28'}${snapAgeDays !== null ? ` (${snapAgeDays}d ago)` : ''}`;
      ld.roles.forEach((r, idx) => {
        const fit = resume && window.ResumeApply?.evaluateFit
          ? window.ResumeApply.evaluateFit(resume, s, r)
          : null;
        const locStr = r.location || s.city;
        liveEntries.push({
          kind: 'live',
          startup: s,
          role: r,
          roleIdx: idx,
          title: r.title,
          location: locStr,
          isSouthIndia: isSouthIndiaRoleLocation(locStr),
          exp: r.exp || '',
          dept: r.dept || getSectorMeta(s.sector).short,
          boardUrl: safeUrl(r.url) !== '#' ? safeUrl(r.url) : boardUrl,
          isCareerPage,
          source: ld.source || 'Official website',
          liveSynced: isSynced,
          potentiallyExpired: !isSynced && isPotentiallyExpired,
          updatedLabel,
          contact,
          fit,
        });
      });
    });

    const companyEntries = startups.map(s => {
      const ld = liveMap[s.id] || null;
      const contact = getContact(s);
      const boardInfo = getBoardUrl(s, ld);
      const boardUrl = boardInfo.url;
      const isCareerPage = boardInfo.isCareerPage;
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
        isCareerPage,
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

  function render() {
    const body = document.getElementById('jobsBody');
    const titleEl = document.getElementById('jobsTitle');
    const subEl = document.getElementById('jobsSub');
    if (!body) return;

    const startups = ui.getStartups() || [];
    const { liveEntries, companyEntries, emailEntries, startupIdsWithLive } = buildData(startups);
    const dedicatedEmailCount = emailEntries.filter(c => c.contact.isDedicated).length;
    const syncedRoleCount = liveEntries.filter(r => r.liveSynced).length;
    const snapshotRoleCount = liveEntries.length - syncedRoleCount;
    const southRoleCount = liveEntries.filter(r => r.isSouthIndia).length;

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
      if (ui.scope === 'live') {
        if (ui.jobLoc === 'south' && !j.isSouthIndia) return false;
        if (ui.jobLoc === 'outside' && j.isSouthIndia) return false;
        if (ui.sourceKind === 'synced' && !j.liveSynced) return false;
        if (ui.sourceKind === 'snapshot' && j.liveSynced) return false;
        if (ui.dept !== 'all' && j.dept !== ui.dept) return false;
      }
      if (ui.scope === 'emails' && ui.emailKindFilter === 'hiring' && !j.contact.isDedicated) return false;
      if (q) {
        const hay = [
          j.title, j.location, j.dept, j.exp || '', j.rolesText || '', j.source,
          s.name, ...(Array.isArray(s.aliases) ? s.aliases : []), s.city, s.area, st, s.product || '', s.newTech || '',
          j.contact.email, j.contact.ceo,
          getSectorMeta(s.sector).label, ...(s.skills || [])
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (ui.scope === 'live') {
      filtered.sort((a, b) =>
        (b.isSouthIndia ? 1 : 0) - (a.isSouthIndia ? 1 : 0) ||
        (b.liveSynced ? 1 : 0) - (a.liveSynced ? 1 : 0) ||
        a.startup.name.localeCompare(b.startup.name)
      );
    } else {
      filtered.sort((a, b) => (b.liveCount - a.liveCount) || ((b.contact.isDedicated ? 2 : b.contact.email ? 1 : 0) - (a.contact.isDedicated ? 2 : a.contact.email ? 1 : 0)) || a.startup.name.localeCompare(b.startup.name));
    }

    if (titleEl) titleEl.textContent = 'Hiring Hub — Live-Synced Boards & Snapshots';
    if (subEl) {
      subEl.textContent = `Live ATS openings (${syncedRoleCount}) separated from unconfirmed historical snapshots (${snapshotRoleCount}) + ${emailEntries.length} published emails.`;
    }

    const syncedBoardsCount = Object.values(window.LIVE_ROLES_MAP || {}).filter(x => x?.liveSynced).length;
    const visible = ui.showAll ? filtered : filtered.slice(0, 120);
    const hasFilter = Boolean(q || ui.entityType !== 'all' || ui.stateName !== 'all' || ui.sector !== 'all' || ui.dept !== 'all' || ui.emailKindFilter !== 'all' || ui.jobLoc !== 'south' || ui.sourceKind !== 'all');

    body.innerHTML = `
      <div class="hh-kpi-strip">
        <div class="hh-kpi"><span class="hh-kpi-val">${liveEntries.length}</span><span class="hh-kpi-lbl">${syncedRoleCount} Synced · ${snapshotRoleCount} Snapshot</span></div>
        <div class="hh-kpi"><span class="hh-kpi-val">${syncedBoardsCount}</span><span class="hh-kpi-lbl">Live-Synced ATS Boards</span></div>
        <div class="hh-kpi"><span class="hh-kpi-val">${emailEntries.length}</span><span class="hh-kpi-lbl">Published Emails (${dedicatedEmailCount} HR)</span></div>
        <div class="hh-kpi"><span class="hh-kpi-val">${startupIdsWithLive.size}/${startups.length}</span><span class="hh-kpi-lbl">${esc(formatSyncLabel())}</span></div>
      </div>

      <div class="hh-legend-note">
        <strong>LIVE SYNCED</strong> = fetched directly from the company’s official ATS API on this visit.
        <strong>SNAPSHOT · POTENTIALLY EXPIRED</strong> = historical listing from ${esc(window.LIVE_ROLES_UPDATED || '2026-12-28')}; verify availability on the source link before applying.
      </div>

      <div class="jb-scope-row">
        <button type="button" class="jb-scope-btn ${ui.scope === 'live' ? 'active' : ''}" data-jb-scope="live">
          <span class="lr-dot"></span> Roles (${ui.jobLoc === 'south' ? southRoleCount : liveEntries.length})
        </button>
        <button type="button" class="jb-scope-btn ${ui.scope === 'emails' ? 'active' : ''}" data-jb-scope="emails">
          Emails (${emailEntries.length})
        </button>
        <button type="button" class="jb-scope-btn ${ui.scope === 'all' ? 'active' : ''}" data-jb-scope="all">
          All Portals (${companyEntries.length})
        </button>
        <span class="jb-fit-hint">Verify active status directly on the source link before applying</span>
      </div>

      <div class="jb-toolbar">
        <input id="jbSearchInput" class="pl-search" type="search" placeholder="Search role, company, email, city, skill (Embedded, FPGA, ROS, AI, BMS)..." value="${esc(ui.query)}" />
        ${ui.scope === 'live' ? `
          <select id="jbJobLocSel" class="mini-select jb-sel" aria-label="Filter by role location">
            <option value="south" ${ui.jobLoc === 'south' ? 'selected' : ''}>Role: South India</option>
            <option value="outside" ${ui.jobLoc === 'outside' ? 'selected' : ''}>Role: Outside South India / Intl</option>
            <option value="all" ${ui.jobLoc === 'all' ? 'selected' : ''}>Role: All Locations</option>
          </select>
          <select id="jbSourceSel" class="mini-select jb-sel" aria-label="Filter by listing type">
            <option value="all" ${ui.sourceKind === 'all' ? 'selected' : ''}>Synced + Snapshots</option>
            <option value="synced" ${ui.sourceKind === 'synced' ? 'selected' : ''}>Live-Synced Only</option>
            <option value="snapshot" ${ui.sourceKind === 'snapshot' ? 'selected' : ''}>Snapshots Only</option>
          </select>
        ` : ''}
        <select id="jbEntitySel" class="mini-select jb-sel" aria-label="Filter by segment">
          <option value="all" ${ui.entityType === 'all' ? 'selected' : ''}>Startups &amp; Companies</option>
          <option value="startup" ${ui.entityType === 'startup' ? 'selected' : ''}>Startups only</option>
          <option value="company" ${ui.entityType === 'company' ? 'selected' : ''}>Companies only</option>
        </select>
        <select id="jbStateSel" class="mini-select jb-sel" aria-label="Filter by organization state">
          ${statesList.map(st => `<option value="${esc(st)}" ${ui.stateName === st ? 'selected' : ''}>${st === 'all' ? 'Org: All States' : `Org: ${esc(st)}`}</option>`).join('')}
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
        ${hasFilter ? `<button type="button" id="jbResetBtn" class="jb-chip reset">Reset</button>` : ''}
      </div>

      <div class="jb-count-line">
        Showing <strong>${visible.length}</strong> of <strong>${filtered.length}</strong> ${ui.scope === 'live' ? (ui.jobLoc === 'south' ? 'South India role listings' : ui.jobLoc === 'outside' ? 'outside South India / international role listings' : 'role listings (all locations)') : ui.scope === 'emails' ? 'organizations with published emails' : 'South India deep-tech organizations'}
        ${filtered.length > 120 && !ui.showAll ? ` — <button type="button" id="jbShowAllBtn" class="text-link" style="font-weight:700">Show all ${filtered.length}</button>` : ''}
      </div>

      <div class="jb-list">
        ${visible.length ? visible.map((j, i) => ui.scope === 'live' ? renderLiveCard(j, i) : renderCompanyCard(j, i)).join('') : `<div class="empty-state">No matches for these filters. Try switching Role Location to "All Locations", clearing your search, or clicking Reset. <button type="button" id="jbEmptyResetBtn" class="empty-reset-btn">Clear all Hiring Hub filters</button></div>`}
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
    document.getElementById('jbJobLocSel')?.addEventListener('change', (e) => { ui.jobLoc = e.target.value; ui.showAll = false; render(); });
    document.getElementById('jbSourceSel')?.addEventListener('change', (e) => { ui.sourceKind = e.target.value; ui.showAll = false; render(); });
    document.getElementById('jbEntitySel')?.addEventListener('change', (e) => { ui.entityType = e.target.value; render(); });
    document.getElementById('jbStateSel')?.addEventListener('change', (e) => { ui.stateName = e.target.value; render(); });
    document.getElementById('jbSectorSel')?.addEventListener('change', (e) => { ui.sector = e.target.value; render(); });
    document.getElementById('jbDeptSel')?.addEventListener('change', (e) => { ui.dept = e.target.value; render(); });
    document.getElementById('jbEmailKindSel')?.addEventListener('change', (e) => { ui.emailKindFilter = e.target.value; render(); });
    document.getElementById('jbResetBtn')?.addEventListener('click', () => {
      ui.query = ''; ui.entityType = 'all'; ui.stateName = 'all'; ui.jobLoc = 'south'; ui.sourceKind = 'all'; ui.sector = 'all'; ui.dept = 'all'; ui.emailKindFilter = 'all'; render();
    });
    document.getElementById('jbEmptyResetBtn')?.addEventListener('click', () => {
      ui.query = ''; ui.entityType = 'all'; ui.stateName = 'all'; ui.jobLoc = 'south'; ui.sourceKind = 'all'; ui.sector = 'all'; ui.dept = 'all'; ui.emailKindFilter = 'all'; render();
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

  function renderLiveCard(j) {
    const sec = getSectorMeta(j.startup.sector);
    const yr = j.startup.founded || window.FOUNDED_YEARS_MAP?.[j.startup.id] || null;
    const gi = j.startup.govtInfo || window.GOVT_FUNDING_MAP?.[j.startup.id] || null;
    const em = j.contact.email;
    const mailHref = em ? `mailto:${em}?subject=${encodeURIComponent(`Application: ${j.title} — ${j.startup.name}`)}` : '';
    return `
      <article class="jb-card is-live">
        <div class="jb-card-main">
          <div class="jb-card-top">
            ${j.liveSynced
              ? `<span class="lr-synced-badge">LIVE SYNCED</span>`
              : `<span class="jb-kind-pill snapshot">${j.potentiallyExpired ? 'SNAPSHOT · POTENTIALLY EXPIRED' : 'SNAPSHOT · UNCONFIRMED'}</span>`}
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
            ${!j.isSouthIndia ? `<span class="hh-outside-tag">Outside South India</span>` : ''}
            ${j.exp ? `<span>· ${esc(j.exp)}</span>` : ''}
            <span>· ${esc(j.updatedLabel)}</span>
            ${j.boardUrl !== '#' ? `<span>· <a href="${j.boardUrl}" target="_blank" rel="noopener noreferrer">Source ↗</a></span>` : `<span>· ${esc(j.source)}</span>`}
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
          ${j.boardUrl !== '#' ? `<a class="hh-btn-career" href="${j.boardUrl}" target="_blank" rel="noopener noreferrer">Source / Apply ↗</a>` : ''}
          <div class="jb-sub-actions">
            ${mailHref ? `<a class="hh-btn-mailto" href="${esc(mailHref)}">${j.contact.isDedicated ? 'Email HR ✉' : 'Email Contact ✉'}</a>` : ''}
            <button type="button" class="rlc-btn" data-jb-map="${esc(j.startup.id)}">On Map</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCompanyCard(j) {
    const sec = getSectorMeta(j.startup.sector);
    const yr = j.startup.founded || window.FOUNDED_YEARS_MAP?.[j.startup.id] || null;
    const gi = j.startup.govtInfo || window.GOVT_FUNDING_MAP?.[j.startup.id] || null;
    const em = j.contact.email;
    const mailHref = em ? `mailto:${em}?subject=${encodeURIComponent(`Application / Inquiry — ${j.startup.name}`)}` : '';
    return `
      <article class="jb-card ${j.liveCount ? 'is-live' : ''}">
        <div class="jb-card-main">
          <div class="jb-card-top">
            ${j.liveCount ? `<span class="jb-kind-pill ${j.liveSynced ? 'live' : 'snapshot'}">${j.liveCount} ${j.liveSynced ? 'SYNCED' : 'SNAPSHOT'}</span>` : ''}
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
          ${j.boardUrl !== '#' ? `<a class="hh-btn-career" href="${j.boardUrl}" target="_blank" rel="noopener noreferrer">${j.isCareerPage ? 'Careers Page ↗' : 'Official Website ↗'}</a>` : ''}
          <div class="jb-sub-actions">
            ${mailHref ? `<a class="hh-btn-mailto" href="${esc(mailHref)}">${j.contact.isDedicated ? 'Email HR ✉' : 'Email Contact ✉'}</a>` : ''}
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

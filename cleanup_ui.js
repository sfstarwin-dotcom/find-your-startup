/* ==========================================================================
   UI Cleanup, Data Confidence, Deduplicated Sources & 3-Startup Comparison
   1. Keeps "Add Startup" modal hidden while keeping the localStorage Saved
      Shortlist (#savedFilterBtn, #drawerSaveBtn, .list-star) fully active.
   2. Renders verified Founding Years (`Est. YYYY`) and honest Data Confidence
      labels (`Verified`, `Partially Verified`, `Unverified`).
   3. Deduplicates source URLs across Funding Details and Verification sections
      (never repeating the same link twice in a single startup drawer).
   4. Displays explicit `Last checked` dates (flagging missing or future dates)
      and a visible `⚑ Report incorrect information` button on every drawer.
   5. Adds up-to-3 Startup Side-by-Side Comparison tray & modal.
   ========================================================================== */
(function () {
  const COMPARE_KEY = 'fys_compare_ids_v1';
  const MAX_COMPARE = 3;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeHttp(url) {
    const val = String(url || '').trim();
    return /^https?:\/\//i.test(val) ? val : '';
  }

  function normalizeUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '').toLowerCase();
  }

  function loadCompareIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]');
      if (Array.isArray(parsed)) return parsed.slice(0, MAX_COMPARE);
    } catch (_) {}
    return [];
  }

  function saveCompareIds(ids) {
    try { localStorage.setItem(COMPARE_KEY, JSON.stringify(ids.slice(0, MAX_COMPARE))); } catch (_) {}
  }

  let compareIds = loadCompareIds();

  function getStartupById(id) {
    const init = Array.isArray(window.TN_INITIAL_STARTUPS) ? window.TN_INITIAL_STARTUPS : [];
    return init.find((s) => s.id === id) || null;
  }

  function getStartupByName(name) {
    const target = String(name || '').trim().toLowerCase();
    if (!target) return null;
    try {
      const raw = localStorage.getItem('south_india_deeptech_v6');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const hit = parsed.find((s) => String(s?.name || '').trim().toLowerCase() === target);
          if (hit) return hit;
        }
      }
    } catch (_) {}
    const init = Array.isArray(window.TN_INITIAL_STARTUPS) ? window.TN_INITIAL_STARTUPS : [];
    return init.find((s) => String(s?.name || '').trim().toLowerCase() === target) || null;
  }

  function getFoundedYear(s) {
    if (!s) return null;
    return s.founded || window.FOUNDED_YEARS_MAP?.[s.id] || null;
  }

  function getDataConfidence(s) {
    if (!s) return { label: 'Unverified', cls: 'unverified', reason: 'Missing record' };
    const emailRec = window.VERIFIED_EMAIL_MAP?.[s.id];
    const contactRec = window.CONTACTS_MAP?.[s.id];
    const liveData = window.LIVE_ROLES_MAP?.[s.id];
    const hasSite = Boolean(safeHttp(s.website));
    const hasChecked = Boolean(s.lastChecked || contactRec?.lastChecked || emailRec?.lastChecked);
    const hasFundingSrc = Boolean(safeHttp(s.fundingDetails?.sourceUrl));
    const hasEmailSrc = Boolean(safeHttp(emailRec?.source));
    const hasEmail = Boolean(contactRec?.companyEmail || s.applyEmail || emailRec?.email);
    const hasGovt = Boolean(s.govtInfo || window.GOVT_FUNDING_MAP?.[s.id]);
    const isSynced = Boolean(liveData?.liveSynced);

    if (hasSite && hasChecked && (hasFundingSrc || hasEmailSrc)) {
      return { label: 'Verified', cls: 'verified', reason: 'Official site, source link, and last-checked date recorded.' };
    }
    if (hasSite && (hasChecked || hasFundingSrc || hasEmailSrc || hasEmail || hasGovt || isSynced)) {
      return { label: 'Partially Verified', cls: 'partial', reason: 'Some fields verified; other details or check date need review.' };
    }
    return { label: 'Unverified', cls: 'unverified', reason: 'No dated source verification recorded yet.' };
  }
  window.getDataConfidence = getDataConfidence;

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

  function resolveContact(s) {
    const contactRec = window.CONTACTS_MAP?.[s.id];
    const emailRec = window.VERIFIED_EMAIL_MAP?.[s.id];
    const liveData = window.LIVE_ROLES_MAP?.[s.id] || null;

    const careerCandidate =
      safeHttp(liveData?.boardUrl) ||
      safeHttp(s.careersUrl) ||
      safeHttp(s.careers);
    const websiteFallback = safeHttp(s.website);
    const careerUrl = careerCandidate || websiteFallback;
    const isCareerPage = isRealCareersUrl(careerCandidate, websiteFallback);

    const raw = `${contactRec?.companyEmail || ''} ${s.applyEmail || ''} ${emailRec?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`;
    const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const hiringEmail = contactRec?.companyEmail || s.applyEmail || emailRec?.email || (emailMatch ? emailMatch[0] : '');
    const rawKind = contactRec?.companyEmailKind || s.applyEmailKind || emailRec?.kind || (hiringEmail ? 'Official Contact' : '');
    const localPart = (hiringEmail.split('@')[0] || '').toLowerCase();
    const isSales = /^(sales|marketing|business)$/.test(localPart) || /sales/i.test(rawKind);
    const isSalesOrSupport = /^(sales|support|marketing|enquiries|enquiry|info|hello|contact|contacts|admin|business|care|team|communications?|echo)$/.test(localPart);
    const isDedicated = !isSalesOrSupport && /career|hr|job|talent|join|people|hiring|recruit|resume|humancapital/i.test(
      `${rawKind} ${localPart}`
    );
    const emailKind = isDedicated
      ? (rawKind || 'Careers / HR')
      : (isSales ? 'Sales Contact (Not HR)' : 'General Contact (Not HR)');
    const isConfirmedHiring = isDedicated || isCareerPage;

    const ceoName = s.ceo || contactRec?.ceo || '';
    const ceoEmail = s.ceoEmail || contactRec?.ceoEmail || '';
    const lastChecked = s.lastChecked || contactRec?.lastChecked || emailRec?.lastChecked || '';
    const emailSourceUrl = safeHttp(emailRec?.source);
    const fundingSourceUrl = safeHttp(s.fundingDetails?.sourceUrl);
    return { careerUrl, isCareerPage, isConfirmedHiring, isSales, hiringEmail, emailKind, isDedicated, ceoName, ceoEmail, lastChecked, emailSourceUrl, fundingSourceUrl, websiteFallback };
  }

  function toggleCompare(id) {
    if (!id) return;
    const idx = compareIds.indexOf(id);
    if (idx >= 0) {
      compareIds.splice(idx, 1);
    } else if (compareIds.length >= MAX_COMPARE) {
      alert(`You can compare up to ${MAX_COMPARE} startups at a time. Remove one first.`);
      return;
    } else {
      compareIds.push(id);
    }
    saveCompareIds(compareIds);
    renderCompareTray();
    syncCompareButtons();
  }

  function syncCompareButtons() {
    document.querySelectorAll('[data-compare-toggle]').forEach((btn) => {
      const active = compareIds.includes(btn.dataset.compareToggle);
      btn.classList.toggle('active', active);
      btn.textContent = active ? '✓ Comparing' : '+ Compare';
    });
  }

  function renderCompareTray() {
    // Prune any removed IDs
    compareIds = compareIds.filter((id) => Boolean(getStartupById(id)));
    saveCompareIds(compareIds);

    let tray = document.getElementById('compareTray');
    if (!tray) {
      tray = document.createElement('div');
      tray.id = 'compareTray';
      tray.className = 'compare-tray hidden';
      document.body.appendChild(tray);
    }
    if (!compareIds.length) {
      tray.classList.add('hidden');
      tray.innerHTML = '';
      return;
    }
    tray.classList.remove('hidden');
    tray.innerHTML = `
      <span class="ct-label">Compare (${compareIds.length}/${MAX_COMPARE}):</span>
      <div class="ct-chips">
        ${compareIds.map((id) => {
          const st = getStartupById(id);
          return `<span class="ct-chip">${esc(st?.name || id)} <button type="button" data-ct-remove="${esc(id)}" aria-label="Remove">×</button></span>`;
        }).join('')}
      </div>
      <button type="button" id="ctOpenBtn" class="ct-open-btn">Compare Now</button>
      <button type="button" id="ctClearBtn" class="ct-clear-btn">Clear</button>
    `;
    tray.querySelectorAll('[data-ct-remove]').forEach((b) => {
      b.addEventListener('click', () => toggleCompare(b.dataset.ctRemove));
    });
    document.getElementById('ctOpenBtn')?.addEventListener('click', openCompareModal);
    document.getElementById('ctClearBtn')?.addEventListener('click', () => {
      compareIds = [];
      saveCompareIds(compareIds);
      renderCompareTray();
      syncCompareButtons();
    });
  }

  function openCompareModal() {
    const backdrop = document.getElementById('compareBackdrop');
    const body = document.getElementById('compareBody');
    if (!backdrop || !body) return;
    const items = compareIds.map(getStartupById).filter(Boolean);
    if (!items.length) return;

    const rows = [
      ['Type', (s) => (s.entityType || 'startup') === 'company' ? 'Deep-Tech Company' : 'Deep-Tech Startup'],
      ['Sector', (s) => (window.TN_SECTORS || []).find((x) => x.id === s.sector)?.label || s.sector],
      ['Location', (s) => `${s.city || '—'}, ${s.state || 'Tamil Nadu'}`],
      ['Founded', (s) => getFoundedYear(s) ? `Est. ${getFoundedYear(s)}` : 'Unverified'],
      ['Funding Stage', (s) => s.stage || '—'],
      ['Funding Info', (s) => s.fundingTotal || s.stage || 'Unverified'],
      ['FY25 Disclosed PAT', (s) => {
        const pf = window.PROFITABILITY_MAP?.[s.id];
        return pf ? `${window.formatPatCr ? window.formatPatCr(pf.patCr) : `₹${pf.patCr} Cr`} (${pf.fy})` : 'Not disclosed / Unverified';
      }],
      ['Firmware / Embedded', (s) => window.isFirmwareOrg?.(s) ? 'Yes' : 'Not listed'],
      ['Govt Backing', (s) => {
        const g = s.govtInfo || window.GOVT_FUNDING_MAP?.[s.id];
        return g ? `${g.badge} (${(g.agencies || []).join(', ')})` : 'None recorded';
      }],
      ['Data Confidence', (s) => getDataConfidence(s).label],
      ['Last Checked', (s) => {
        const c = resolveContact(s);
        return c.lastChecked || 'Not recorded';
      }],
      ['Contact / Careers', (s) => {
        const c = resolveContact(s);
        const parts = [];
        if (c.hiringEmail) parts.push(c.hiringEmail);
        if (c.careerUrl) parts.push(c.isCareerPage ? 'Careers page listed' : 'Official website');
        return parts.join(' · ') || '—';
      }],
    ];

    body.innerHTML = `
      <div class="cmp-scroll">
        <table class="cmp-table">
          <thead>
            <tr>
              <th>Field</th>
              ${items.map((s) => `<th>${esc(s.name)} <button type="button" class="cmp-rm" data-cmp-rm="${esc(s.id)}">Remove</button></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(([label, fn]) => `
              <tr>
                <td class="cmp-lbl">${esc(label)}</td>
                ${items.map((s) => `<td>${esc(fn(s))}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    body.querySelectorAll('[data-cmp-rm]').forEach((b) => {
      b.addEventListener('click', () => {
        toggleCompare(b.dataset.cmpRm);
        if (!compareIds.length) backdrop.classList.add('hidden');
        else openCompareModal();
      });
    });
    backdrop.classList.remove('hidden');
  }

  function buildDirectApplyCard(s, alreadyShownUrls) {
    const c = resolveContact(s);
    const conf = getDataConfidence(s);
    const subject = encodeURIComponent(`Application / Inquiry — ${s.name}`);
    const mailtoHr = c.hiringEmail ? `mailto:${c.hiringEmail}?subject=${subject}` : '';
    const mailtoCeo = c.ceoEmail ? `mailto:${c.ceoEmail}?subject=${subject}` : '';
    const cardTitle = c.isConfirmedHiring ? 'Direct Apply' : 'Contact & Official Site';
    const careerLabel = c.isCareerPage ? 'Careers Page ↗' : 'Official Website ↗';
    const emailBtnLabel = c.isDedicated ? 'Email HR ✉' : (c.isSales ? 'Email Sales ✉' : 'Email Contact ✉');
    const emailFieldLabel = c.isDedicated ? 'Hiring / HR Email' : c.emailKind;
    const statusBadge = c.isDedicated
      ? `<span class="da-badge hr">HR Email Verified</span>`
      : (c.hiringEmail
          ? `<span class="da-badge general">${esc(c.isSales ? 'Sales Contact' : 'General Contact')}</span>`
          : (c.isCareerPage ? `<span class="da-badge hr">Careers Page Listed</span>` : ''));

    const card = document.createElement('div');
    card.className = 'da-card';

    // Deduplicate source links against links already rendered in .funding-details-card
    const seen = new Set([...alreadyShownUrls].map(normalizeUrl));
    const uniqueLinks = [];
    const pushLink = (url, label) => {
      if (!url) return;
      const key = normalizeUrl(url);
      if (seen.has(key)) return;
      seen.add(key);
      uniqueLinks.push(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`);
    };
    pushLink(c.fundingSourceUrl, 'Funding source ↗');
    pushLink(c.emailSourceUrl, 'Email source ↗');
    if (!uniqueLinks.length && alreadyShownUrls.size === 0) {
      pushLink(c.websiteFallback, 'Official site ↗');
    }

    const today = new Date().toISOString().slice(0, 10);
    const isFuture = c.lastChecked && /^\d{4}-\d{2}-\d{2}$/.test(c.lastChecked) && c.lastChecked > today;
    const dateHtml = c.lastChecked
      ? (isFuture
          ? `<span class="da-date-flag warn">⚠ Future date flagged: ${esc(c.lastChecked)}</span>`
          : `<span class="da-date-ok">Last checked: ${esc(c.lastChecked)}</span>`)
      : `<span class="da-date-flag missing">Last checked: Not recorded (needs review)</span>`;

    const issueTitle = encodeURIComponent(`Data correction: ${s.name} (${s.id})`);
    const issueBody = encodeURIComponent(`Organization: ${s.name}\nID: ${s.id}\nPage: https://find-your-startup.vercel.app/?startup=${encodeURIComponent(s.id)}\n\nWhat is incorrect?\n\nSource URL (if available):\n`);
    const reportUrl = `https://github.com/sfstarwin-dotcom/find-your-startup/issues/new?title=${issueTitle}&body=${issueBody}`;
    const isComparing = compareIds.includes(s.id);

    card.innerHTML = `
      <div class="da-head">
        <span class="da-title">${esc(cardTitle)}</span>
        <div class="da-head-pills">
          <span class="conf-pill ${conf.cls}" title="${esc(conf.reason)}">${esc(conf.label)}</span>
          ${statusBadge}
        </div>
      </div>
      <div class="da-btn-row ${c.careerUrl && c.hiringEmail ? 'two-col' : ''}">
        ${c.careerUrl ? `<a class="da-btn-career" href="${esc(c.careerUrl)}" target="_blank" rel="noopener noreferrer">${careerLabel}</a>` : ''}
        ${mailtoHr ? `<a class="da-btn-email" href="${esc(mailtoHr)}">${emailBtnLabel}</a>` : ''}
      </div>
      ${c.hiringEmail ? `
        <div class="da-email-row">
          <div class="da-email-meta">
            <span class="da-email-lbl ${c.isDedicated ? 'hr' : ''}">${esc(emailFieldLabel)}</span>
            <a class="da-email-addr" href="${esc(mailtoHr)}">${esc(c.hiringEmail)}</a>
          </div>
          <button type="button" class="da-copy-btn" data-da-copy="${esc(c.hiringEmail)}">Copy</button>
        </div>
      ` : `<p class="da-no-email">${c.isCareerPage ? 'No public HR email published — apply directly on the Careers Page above.' : 'No dedicated HR email or careers page verified — visit Official Website above.'}</p>`}
      <div class="da-verify-row">
        <div class="da-verify-meta">${dateHtml}</div>
        ${uniqueLinks.length ? `<div class="da-src-links">${uniqueLinks.join(' · ')}</div>` : ''}
        <div class="da-report-row">
          <button type="button" class="da-compare-btn ${isComparing ? 'active' : ''}" data-compare-toggle="${esc(s.id)}">${isComparing ? '✓ Comparing' : '+ Compare'}</button>
          <a class="da-report-btn" href="${esc(reportUrl)}" target="_blank" rel="noopener noreferrer">⚑ Report incorrect information</a>
          <button type="button" class="da-copy-btn" data-da-copy="${esc(`Data correction request — ${s.name} (${s.id}) | https://find-your-startup.vercel.app/?startup=${s.id}`)}">Copy ID</button>
        </div>
      </div>
      ${(c.ceoName || c.ceoEmail) ? `
        <div class="da-ceo-box">
          <div class="da-ceo-head">
            <span class="da-ceo-lbl">CEO / Founder</span>
            ${c.ceoName ? `<span class="da-ceo-name">${esc(c.ceoName)}</span>` : ''}
          </div>
          ${c.ceoEmail ? `
            <div class="da-email-row">
              <div class="da-email-meta">
                <span class="da-email-lbl">CEO Email</span>
                <a class="da-email-addr" href="${esc(mailtoCeo)}">${esc(c.ceoEmail)}</a>
              </div>
              <button type="button" class="da-copy-btn" data-da-copy="${esc(c.ceoEmail)}">Copy</button>
            </div>
            <a class="da-btn-ceo" href="${esc(mailtoCeo)}">Email CEO Directly ✉</a>
          ` : ''}
        </div>
      ` : ''}
    `;

    card.querySelectorAll('[data-da-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.daCopy || '';
        if (!val) return;
        const done = () => {
          const prev = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = prev; }, 1200);
        };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(val).then(done, done);
        else done();
      });
    });
    card.querySelector('[data-compare-toggle]')?.addEventListener('click', (e) => {
      toggleCompare(e.currentTarget.dataset.compareToggle);
    });

    return card;
  }

  function scrubDrawer() {
    const body = document.getElementById('drawerContent');
    if (!body) return;

    const titleText = body.querySelector('.drawer-title')?.textContent || '';
    const startup = getStartupByName(titleText);
    const yr = getFoundedYear(startup);
    const conf = getDataConfidence(startup);

    // Collect URLs already rendered inside .funding-details-card so we never duplicate links
    const alreadyShownUrls = new Set();
    body.querySelectorAll('.funding-details-card a[href], .drawer-actions a[href]').forEach((a) => {
      const h = safeHttp(a.getAttribute('href'));
      if (h) alreadyShownUrls.add(h);
    });

    // Inject Founded Year + Data Confidence pill into drawer header
    const badgeRow = document.getElementById('drawerBadgeRow');
    if (badgeRow) {
      badgeRow.querySelectorAll('.badge').forEach((b) => {
        if (/live roles|careers verified/i.test(b.textContent || '')) b.remove();
      });
      badgeRow.querySelectorAll('.fys-founded-pill, .conf-pill').forEach((el) => el.remove());
      if (yr) {
        const pill = document.createElement('span');
        pill.className = 'fys-founded-pill';
        pill.textContent = `Est. ${yr}`;
        pill.title = `Founded / incorporated in ${yr}`;
        badgeRow.appendChild(pill);
      }
      if (startup) {
        const cp = document.createElement('span');
        cp.className = `conf-pill ${conf.cls}`;
        cp.textContent = conf.label;
        cp.title = conf.reason;
        badgeRow.appendChild(cp);
        const esReason = window.getEarlyStageReason?.(startup);
        badgeRow.querySelectorAll('.es-group-pill').forEach((el) => el.remove());
        if (esReason) {
          const ep = document.createElement('span');
          ep.className = 'es-group-pill';
          ep.textContent = 'Early-stage, no hiring signal';
          ep.title = esReason;
          badgeRow.appendChild(ep);
        }
        badgeRow.querySelectorAll('.inc-pill').forEach((el) => el.remove());
        const incSt = window.getIncubatorStatus?.(startup);
        if (incSt === 'only' || incSt === 'affiliated') {
          const ip = document.createElement('span');
          ip.className = `inc-pill ${incSt}`;
          ip.textContent = incSt === 'only' ? 'Incubator-only' : 'Incubator-affiliated';
          badgeRow.appendChild(ip);
        }
      }
    }

    const locEl = body.querySelector('.drawer-location');
    if (locEl && yr && !locEl.dataset.yearAdded) {
      locEl.dataset.yearAdded = '1';
      locEl.textContent = `${locEl.textContent} · Est. ${yr}`;
    }

    // Remove drawer "Build a Project" mini-card & per-startup live roles card
    body.querySelectorAll('.proj-mini-card').forEach((el) => el.remove());
    body.querySelectorAll('.live-roles-card').forEach((el) => el.remove());

    // Replace Quick Apply card with deduplicated Direct Apply + Confidence + Compare + Report card
    const qaCard = body.querySelector('.quick-apply-card');
    if (qaCard) {
      if (startup) qaCard.replaceWith(buildDirectApplyCard(startup, alreadyShownUrls));
      else qaCard.remove();
    }

    // Remove legacy redundant sections
    body.querySelectorAll('.drawer-section').forEach((sec) => {
      const h4 = sec.querySelector('h4');
      const txt = (h4?.textContent || '').trim();
      if (/verification source|current hiring|people they hire/i.test(txt)) {
        sec.remove();
      }
    });

    const editBtn = body.querySelector('#editBtn');
    if (editBtn) editBtn.remove();

    body.querySelectorAll('.drawer-actions a').forEach((a) => {
      if (/official careers/i.test(a.textContent || '')) a.remove();
    });

    body.querySelectorAll('.loc-note').forEach((note) => {
      if (/edit pin/i.test(note.textContent || '')) {
        note.textContent = 'City verified; exact street address not publicly confirmed.';
      }
    });
  }

  function scrubStartupList() {
    const list = document.getElementById('startupList');
    if (!list) return;

    const yearsMap = window.FOUNDED_YEARS_MAP || {};
    list.querySelectorAll('.list-card').forEach((card) => {
      const id = card.dataset.id;
      const yr = yearsMap[id];
      const fundEl = card.querySelector('.list-funding');
      if (yr && fundEl && !fundEl.querySelector('.fys-list-year')) {
        const tag = document.createElement('span');
        tag.className = 'fys-list-year';
        tag.textContent = `Est. ${yr}`;
        fundEl.appendChild(tag);
      }
    });
  }

  function scrubGlobal() {
    // Keep Add Startup hidden, while keeping Saved Shortlist (#savedFilterBtn, #drawerSaveBtn) visible!
    const submitBtn = document.getElementById('openSubmitBtn');
    if (submitBtn) {
      submitBtn.setAttribute('aria-hidden', 'true');
      submitBtn.setAttribute('tabindex', '-1');
      submitBtn.style.display = 'none';
    }
    ['modalBackdrop', 'applyBackdrop'].forEach((id) => {
      const modal = document.getElementById(id);
      if (modal) {
        modal.setAttribute('aria-hidden', 'true');
        modal.classList.add('hidden');
        modal.style.display = 'none';
      }
    });
    const hiringToggle = document.getElementById('hiringToggle');
    if (hiringToggle) {
      hiringToggle.innerHTML = '<span class="chip-pulse"></span>Verified Hiring Email / Portal';
    }
    updateHiringBtnCount();
  }

  function updateHiringBtnCount() {
    const btn = document.getElementById('jobsBtn');
    if (!btn) return;
    const label = btn.querySelector('.pill-text');
    if (label) {
      const m = window.LIVE_ROLES_MAP || {};
      const cnt = Object.values(m).reduce((sum, entry) => sum + (entry?.roles?.length || 0), 0);
      label.textContent = cnt > 0 ? `Hiring (${cnt})` : 'Hiring';
    }
  }

  function countActiveMoreFilters() {
    let count = 0;
    ['stageFilter', 'tierFilter', 'profitFilter', 'incubatorFilter', 'hiringStatusFilter'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.value !== 'all') count += 1;
    });
    ['firmwareToggle', 'hiringToggle', 'govtToggleBtn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.classList.contains('active')) count += 1;
    });
    return count;
  }

  function syncMoreFiltersUi() {
    const count = countActiveMoreFilters();
    const badge = document.getElementById('moreFiltersBadge');
    const clearBtn = document.getElementById('moreFiltersClearBtn');
    const details = document.getElementById('moreFiltersDetails');
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle('hidden', count === 0);
    }
    if (clearBtn) {
      clearBtn.classList.toggle('hidden', count === 0);
    }
    if (details) {
      details.classList.toggle('has-active', count > 0);
    }
  }

  function wireMoreFilters() {
    const clearBtn = document.getElementById('moreFiltersClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        ['stageFilter', 'tierFilter', 'profitFilter', 'incubatorFilter', 'hiringStatusFilter'].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.value !== 'all') {
            el.value = 'all';
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
        ['firmwareToggle', 'hiringToggle'].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList.contains('active')) el.click();
        });
        window.resetGovtFilter?.();
        syncMoreFiltersUi();
      });
    }

    ['stageFilter', 'tierFilter', 'profitFilter', 'incubatorFilter', 'hiringStatusFilter'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => queueMicrotask(syncMoreFiltersUi));
    });
    ['firmwareToggle', 'hiringToggle', 'clearFiltersBtn', 'clearAllFiltersBtn', 'resetDataBtn'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => queueMicrotask(syncMoreFiltersUi));
    });
    document.getElementById('stageLegend')?.addEventListener('click', () => queueMicrotask(syncMoreFiltersUi));
    window.addEventListener('fys:govt-filter-changed', syncMoreFiltersUi);

    syncMoreFiltersUi();
  }

  function wireLegendToggle() {
    const btn = document.getElementById('legendToggleBtn');
    const legend = document.getElementById('stageLegend');
    if (!btn || !legend) return;

    function setOpen(open) {
      legend.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', String(open));
      btn.classList.toggle('is-open', open);
    }

    btn.addEventListener('click', () => {
      setOpen(legend.classList.contains('hidden'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !legend.classList.contains('hidden')) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  function boot() {
    scrubGlobal();
    scrubDrawer();
    scrubStartupList();
    renderCompareTray();
    wireMoreFilters();
    wireLegendToggle();

    document.getElementById('closeCompareBtn')?.addEventListener('click', () => {
      document.getElementById('compareBackdrop')?.classList.add('hidden');
    });
    document.getElementById('compareBackdrop')?.addEventListener('click', (e) => {
      if (e.target === document.getElementById('compareBackdrop')) {
        document.getElementById('compareBackdrop')?.classList.add('hidden');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.getElementById('compareBackdrop')?.classList.contains('hidden')) {
        document.getElementById('compareBackdrop')?.classList.add('hidden');
      }
    });

    const drawerEl = document.getElementById('drawerContent');
    if (drawerEl) new MutationObserver(scrubDrawer).observe(drawerEl, { childList: true });
    const listEl = document.getElementById('startupList');
    if (listEl) new MutationObserver(scrubStartupList).observe(listEl, { childList: true });
    window.addEventListener('fys:live-roles-synced', updateHiringBtnCount);
  }

  window.updateHiringBtnCount = updateHiringBtnCount;
  window.CompareTool = { toggle: toggleCompare, open: openCompareModal, getIds: () => [...compareIds] };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

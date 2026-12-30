/* ==========================================================================
   UI Cleanup — Find Your Startup
   1. Removes "Add Startup" button & modal, "Verification Source", "Edit Pin",
      drawer "Project to Build", per-startup "Current Hiring" sections,
      and the Star / Save Shortlist UI (#savedFilterBtn, #drawerSaveBtn, .list-star).
   2. Renders verified founding years (`Est. YYYY`) in the startup drawer
      header & sidebar list cards from window.FOUNDED_YEARS_MAP.
   3. Replaces the "Resume Fit Check / Best Fit" Quick Apply card inside every
      startup drawer with direct:
        - Click to open Official Careers Page (or Official Website fallback)
        - Direct mailto: link to the verified Hiring / HR Email ID (when published)
        - Direct mailto: link to CEO Email (when published)
   4. Updates top-bar #jobsBtn label to "Hiring" with live synced role count.
   ========================================================================== */
(function () {
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeHttp(url) {
    const val = String(url || '').trim();
    return /^https?:\/\//i.test(val) ? val : '';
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
    const isCareerPage = !!careerCandidate;

    const raw = `${contactRec?.companyEmail || ''} ${s.applyEmail || ''} ${emailRec?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`;
    const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const hiringEmail = contactRec?.companyEmail || s.applyEmail || emailRec?.email || (emailMatch ? emailMatch[0] : '');
    const rawKind = contactRec?.companyEmailKind || s.applyEmailKind || emailRec?.kind || (hiringEmail ? 'Official Contact' : '');
    const localPart = (hiringEmail.split('@')[0] || '').toLowerCase();
    const isSalesOrSupport = /^(sales|support|marketing|enquiries|enquiry|info|hello|contact|admin|business|care|team|communications?)$/.test(localPart);
    const isDedicated = !isSalesOrSupport && /career|hr|job|talent|join|people|hiring|recruit|resume|humancapital/i.test(
      `${rawKind} ${localPart}`
    );
    const emailKind = isDedicated ? (rawKind || 'Careers / HR') : (localPart === 'sales' ? 'Official Contact (Sales)' : rawKind);

    const ceoName = s.ceo || contactRec?.ceo || '';
    const ceoEmail = s.ceoEmail || contactRec?.ceoEmail || '';
    const lastChecked = s.lastChecked || contactRec?.lastChecked || emailRec?.lastChecked || '';
    const emailSourceUrl = safeHttp(emailRec?.source);
    const fundingSourceUrl = safeHttp(s.fundingDetails?.sourceUrl);
    return { careerUrl, isCareerPage, hiringEmail, emailKind, isDedicated, ceoName, ceoEmail, lastChecked, emailSourceUrl, fundingSourceUrl, websiteFallback };
  }

  function buildDirectApplyCard(s) {
    const c = resolveContact(s);
    const subject = encodeURIComponent(`Application / Inquiry — ${s.name}`);
    const mailtoHr = c.hiringEmail ? `mailto:${c.hiringEmail}?subject=${subject}` : '';
    const mailtoCeo = c.ceoEmail ? `mailto:${c.ceoEmail}?subject=${subject}` : '';
    const careerLabel = c.isCareerPage ? 'Careers Page ↗' : 'Official Website ↗';
    const emailBtnLabel = c.isDedicated ? 'Email HR ✉' : 'Email Contact ✉';
    const emailFieldLabel = c.isDedicated ? 'Hiring / HR Email' : (c.emailKind || 'Official Contact Email');

    const card = document.createElement('div');
    card.className = 'da-card';
    card.innerHTML = `
      <div class="da-head">
        <span class="da-title">Direct Apply</span>
        ${c.hiringEmail ? `<span class="da-badge ${c.isDedicated ? 'hr' : ''}">${esc(c.isDedicated ? 'HR Email Verified' : 'Email Verified')}</span>` : ''}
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
      ` : `<p class="da-no-email">No public HR email published — apply directly on the Careers Page above.</p>`}
      ${(() => {
        const today = new Date().toISOString().slice(0, 10);
        const isFuture = c.lastChecked && /^\d{4}-\d{2}-\d{2}$/.test(c.lastChecked) && c.lastChecked > today;
        const dateHtml = c.lastChecked
          ? (isFuture
              ? `<span class="da-date-flag warn">⚠ Future date flagged: ${esc(c.lastChecked)}</span>`
              : `<span class="da-date-ok">Last checked: ${esc(c.lastChecked)}</span>`)
          : `<span class="da-date-flag missing">Last checked: Not recorded (needs review)</span>`;
        const links = [];
        if (c.fundingSourceUrl) links.push(`<a href="${esc(c.fundingSourceUrl)}" target="_blank" rel="noopener noreferrer">Funding source ↗</a>`);
        if (c.emailSourceUrl) links.push(`<a href="${esc(c.emailSourceUrl)}" target="_blank" rel="noopener noreferrer">Email source ↗</a>`);
        if (!links.length && c.websiteFallback) links.push(`<a href="${esc(c.websiteFallback)}" target="_blank" rel="noopener noreferrer">Official site ↗</a>`);
        const issueTitle = encodeURIComponent(`Data correction: ${s.name} (${s.id})`);
        const issueBody = encodeURIComponent(`Organization: ${s.name}\nID: ${s.id}\nPage: https://find-your-startup.vercel.app/?startup=${encodeURIComponent(s.id)}\n\nWhat is incorrect?\n\nSource URL (if available):\n`);
        const reportUrl = `https://github.com/sfstarwin-dotcom/find-your-startup/issues/new?title=${issueTitle}&body=${issueBody}`;
        return `<div class="da-verify-row">
          <div class="da-verify-meta">${dateHtml}</div>
          ${links.length ? `<div class="da-src-links">${links.join(' · ')}</div>` : ''}
          <div class="da-report-row">
            <a class="da-report-btn" href="${esc(reportUrl)}" target="_blank" rel="noopener noreferrer">⚑ Report incorrect information</a>
            <button type="button" class="da-copy-btn" data-da-copy="${esc(`Data correction request — ${s.name} (${s.id}) | https://find-your-startup.vercel.app/?startup=${s.id}`)}">Copy ID</button>
          </div>
        </div>`;
      })()}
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
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(val).then(done, done);
        } else {
          done();
        }
      });
    });

    return card;
  }

  function scrubDrawer() {
    const body = document.getElementById('drawerContent');
    if (!body) return;

    const titleText = body.querySelector('.drawer-title')?.textContent || '';
    const startup = getStartupByName(titleText);
    const yr = getFoundedYear(startup);

    // Inject verified Founded Year badge cleanly into drawer header & location line
    const badgeRow = document.getElementById('drawerBadgeRow');
    if (badgeRow) {
      badgeRow.querySelectorAll('.badge').forEach((b) => {
        if (/live roles|careers verified/i.test(b.textContent || '')) b.remove();
      });
      badgeRow.querySelectorAll('.fys-founded-pill').forEach((el) => el.remove());
      if (yr) {
        const pill = document.createElement('span');
        pill.className = 'fys-founded-pill';
        pill.textContent = `Est. ${yr}`;
        pill.title = `Founded / incorporated in ${yr}`;
        badgeRow.appendChild(pill);
      }
    }

    const locEl = body.querySelector('.drawer-location');
    if (locEl && yr && !locEl.dataset.yearAdded) {
      locEl.dataset.yearAdded = '1';
      locEl.textContent = `${locEl.textContent} · Est. ${yr}`;
    }

    // Remove drawer "Build a Project" mini-card
    body.querySelectorAll('.proj-mini-card').forEach((el) => el.remove());

    // Remove per-startup "Verified Live Hiring Roles" / "Live Hiring Board" card
    body.querySelectorAll('.live-roles-card').forEach((el) => el.remove());

    // Replace "Resume-Aware Quick Apply / Best Fit" card with direct Careers Page + HR email card
    const qaCard = body.querySelector('.quick-apply-card');
    if (qaCard) {
      if (startup) {
        qaCard.replaceWith(buildDirectApplyCard(startup));
      } else {
        qaCard.remove();
      }
    }

    // Remove "Verification Source" and "Current Hiring & People They Hire" sections
    body.querySelectorAll('.drawer-section').forEach((sec) => {
      const h4 = sec.querySelector('h4');
      const txt = (h4?.textContent || '').trim();
      if (/verification source|current hiring|people they hire/i.test(txt)) {
        sec.remove();
      }
    });

    // Remove "Edit Pin" button (since Add/Edit Startup modal is removed)
    const editBtn = body.querySelector('#editBtn');
    if (editBtn) editBtn.remove();

    // Remove duplicate "Official Careers" link in footer actions (now top primary button)
    body.querySelectorAll('.drawer-actions a').forEach((a) => {
      if (/official careers/i.test(a.textContent || '')) a.remove();
    });

    // Clean up obsolete "Edit Pin" hint inside approximate-location note
    body.querySelectorAll('.loc-note').forEach((note) => {
      note.textContent = 'City verified; exact street address not publicly confirmed.';
    });
  }

  function scrubStartupList() {
    const list = document.getElementById('startupList');
    if (!list) return;

    // Remove every star button from sidebar cards
    list.querySelectorAll('.list-star').forEach((el) => el.remove());

    // Append verified `Est. YYYY` tag cleanly inside .list-funding
    const yearsMap = window.FOUNDED_YEARS_MAP || {};
    list.querySelectorAll('.list-card').forEach((card) => {
      const id = card.dataset.id;
      const yr = yearsMap[id];
      if (!yr) return;
      const fundEl = card.querySelector('.list-funding');
      if (!fundEl || fundEl.querySelector('.fys-list-year')) return;
      const tag = document.createElement('span');
      tag.className = 'fys-list-year';
      tag.textContent = `Est. ${yr}`;
      fundEl.appendChild(tag);
    });
  }

  function scrubGlobal() {
    ['openSubmitBtn', 'savedFilterBtn', 'drawerSaveBtn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.setAttribute('aria-hidden', 'true');
        el.setAttribute('tabindex', '-1');
        el.classList.remove('active');
        el.style.display = 'none';
      }
    });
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

  function boot() {
    // Neutralize the legacy 's' bookmark shortcut cleanly in capture phase
    document.addEventListener('keydown', (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 's') {
        e.stopImmediatePropagation();
      }
    }, true);

    scrubGlobal();
    scrubDrawer();
    scrubStartupList();

    const drawerEl = document.getElementById('drawerContent');
    if (drawerEl) {
      new MutationObserver(scrubDrawer).observe(drawerEl, { childList: true });
    }
    const listEl = document.getElementById('startupList');
    if (listEl) {
      new MutationObserver(scrubStartupList).observe(listEl, { childList: true });
    }
    window.addEventListener('fys:live-roles-synced', updateHiringBtnCount);
  }

  window.updateHiringBtnCount = updateHiringBtnCount;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

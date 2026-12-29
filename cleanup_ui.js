/* ==========================================================================
   UI Cleanup — Find Your Startup
   1. Removes "Add Startup" button & modal, "Verification Source", "Edit Pin",
      drawer "Project to Build", and per-startup "Current Hiring" sections.
   2. Replaces the "Resume Fit Check / Best Fit" Quick Apply card inside every
      startup drawer with direct:
        - Click to open Official Careers Page (or Official Website fallback)
        - Direct mailto: link to the verified Hiring / HR Email ID (when published)
        - Direct mailto: link to CEO Email (when published)
   3. Updates top-bar #jobsBtn label to "Hiring" with live synced role count.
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
    const emailKind = contactRec?.companyEmailKind || s.applyEmailKind || emailRec?.kind || (hiringEmail ? 'Official Contact' : '');
    const isDedicated = /career|hr|job|talent|join|people|hiring|recruit|resume|humancapital/i.test(
      `${emailKind} ${hiringEmail.split('@')[0] || ''}`
    );

    const ceoName = s.ceo || contactRec?.ceo || '';
    const ceoEmail = s.ceoEmail || contactRec?.ceoEmail || '';
    return { careerUrl, isCareerPage, hiringEmail, emailKind, isDedicated, ceoName, ceoEmail };
  }

  function buildDirectApplyCard(s) {
    const c = resolveContact(s);
    const subject = encodeURIComponent(`Application / Inquiry — ${s.name}`);
    const mailtoHr = c.hiringEmail ? `mailto:${c.hiringEmail}?subject=${subject}` : '';
    const mailtoCeo = c.ceoEmail ? `mailto:${c.ceoEmail}?subject=${subject}` : '';
    const careerLabel = c.isCareerPage ? 'Careers Page ↗' : 'Official Website ↗';
    const emailBtnLabel = c.isDedicated ? 'Email HR ✉' : 'Email Hiring ✉';
    const emailFieldLabel = c.isDedicated ? 'Hiring / HR Email' : 'Official Contact Email';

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

    // Remove drawer "Build a Project" mini-card
    body.querySelectorAll('.proj-mini-card').forEach((el) => el.remove());

    // Remove per-startup "Verified Live Hiring Roles" / "Live Hiring Board" card
    body.querySelectorAll('.live-roles-card').forEach((el) => el.remove());

    // Replace "Resume-Aware Quick Apply / Best Fit" card with direct Careers Page + HR email card
    const qaCard = body.querySelector('.quick-apply-card');
    if (qaCard) {
      const titleText = body.querySelector('.drawer-title')?.textContent || '';
      const startup = getStartupByName(titleText);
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

    // Remove "X Live Roles" / "Careers Verified" badges from drawer header
    const badgeRow = document.getElementById('drawerBadgeRow');
    if (badgeRow) {
      badgeRow.querySelectorAll('.badge').forEach((b) => {
        if (/live roles|careers verified/i.test(b.textContent || '')) b.remove();
      });
    }
  }

  function scrubGlobal() {
    const addBtn = document.getElementById('openSubmitBtn');
    if (addBtn) {
      addBtn.setAttribute('aria-hidden', 'true');
      addBtn.setAttribute('tabindex', '-1');
      addBtn.style.display = 'none';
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

  function boot() {
    scrubGlobal();
    scrubDrawer();
    const drawerEl = document.getElementById('drawerContent');
    if (drawerEl) {
      new MutationObserver(scrubDrawer).observe(drawerEl, { childList: true });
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
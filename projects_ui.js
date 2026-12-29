/* ==========================================================================
   High-Value Deep-Tech Projects Lab v3 — Find Your Startup
   Features:
     1. Core Fundamentals Required Blueprint per domain (Math/Physics,
        HW/Systems, FW/SW/Protocols, Tools/Standards & Interview Traps)
     2. 30 Hiring-Grade Engineering Blueprints (3 per sector: Intermediate,
        Advanced, Capstone) with Architecture, Fundamentals, Specs, BOM,
        Checkable Milestones, Proof, Interview Check & Resume Bullet.
   ========================================================================== */
(function () {
  const PROGRESS_KEY = 'fys_proj_progress_v2';

  const ui = {
    sector: 'all',
    level: 'all', // 'all' | 'Intermediate' | 'Advanced' | 'Capstone'
    query: '',
    activeId: null,
    showFundamentals: true,
    onJumpStartup: null,
    onFilterSector: null,
    getStartups: () => window.TN_INITIAL_STARTUPS || [],
    showToast: (msg) => console.log(msg),
  };

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadJson(key, fb) {
    try { const r = localStorage.getItem(key); if (r) return JSON.parse(r); } catch (_) {}
    return fb;
  }

  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function getProjects() {
    return window.DEEPTECH_PROJECTS_V2 || [];
  }

  function getFundamentals(sectorId) {
    return (window.DEEPTECH_FUNDAMENTALS || {})[sectorId] || null;
  }

  function getProgressMap() {
    const p = loadJson(PROGRESS_KEY, {});
    return (p && typeof p === 'object') ? p : {};
  }

  function getDoneSet(project) {
    const map = getProgressMap();
    const arr = Array.isArray(map[project.id]) ? map[project.id] : [];
    return new Set(arr.filter((i) => i >= 0 && i < (project.milestones || []).length));
  }

  function getSectorMeta(id) {
    return (window.TN_SECTORS || []).find((s) => s.id === id) || { id, label: id, short: id, color: '#2563EB', soft: '#DBEAFE' };
  }

  function open(opts = {}) {
    if (opts.sector) ui.sector = opts.sector;
    if (opts.projectId) ui.activeId = opts.projectId;
    else if (opts.resetView) ui.activeId = null;
    if (typeof opts.onJumpStartup === 'function') ui.onJumpStartup = opts.onJumpStartup;
    if (typeof opts.onFilterSector === 'function') ui.onFilterSector = opts.onFilterSector;
    if (typeof opts.getStartups === 'function') ui.getStartups = opts.getStartups;
    if (typeof opts.showToast === 'function') ui.showToast = opts.showToast;

    const bd = document.getElementById('projectsBackdrop');
    if (!bd) return;
    render();
    bd.classList.remove('hidden');
  }

  function close() {
    const bd = document.getElementById('projectsBackdrop');
    if (bd) bd.classList.add('hidden');
  }

  function renderFundamentalsPanel(sectorId) {
    const f = getFundamentals(sectorId);
    if (!f) return '';
    const sec = getSectorMeta(sectorId);

    return `
      <section class="p2-fund-card" style="--fund-accent:${sec.color};--fund-soft:${sec.soft}">
        <div class="p2-fund-head">
          <div>
            <span class="p2-fund-kicker" style="color:${sec.color}">Core Fundamentals Required</span>
            <h3 class="p2-fund-title">${esc(f.domain)}</h3>
            <p class="p2-fund-sub">${esc(f.tagline)}</p>
          </div>
          <button type="button" id="p2ToggleFundBtn" class="p2-fund-toggle">
            ${ui.showFundamentals ? 'Hide ▲' : 'Show ▼'}
          </button>
        </div>
        ${ui.showFundamentals ? `
          <div class="p2-fund-grid">
            <div class="p2-fund-box">
              <h5>Math &amp; Physics</h5>
              <ul>${f.mathPhysics.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="p2-fund-box">
              <h5>Hardware &amp; Systems</h5>
              <ul>${f.hardwareSystems.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="p2-fund-box">
              <h5>Firmware, SW &amp; Protocols</h5>
              <ul>${f.firmwareSoftware.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="p2-fund-box">
              <h5>Tools, Standards &amp; Test</h5>
              <ul>${f.toolsStandards.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            </div>
          </div>
          <div class="p2-traps-box">
            <h5>Interview Traps Hiring Managers Actually Ask</h5>
            <ol>${f.interviewTraps.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>
          </div>
        ` : ''}
      </section>
    `;
  }

  function render() {
    const body = document.getElementById('projectsBody');
    const titleEl = document.getElementById('projectsTitle');
    const subEl = document.getElementById('projectsSub');
    if (!body) return;

    const projects = getProjects();
    const sectors = window.TN_SECTORS || [];
    const startups = ui.getStartups() || [];

    if (ui.activeId) {
      const proj = projects.find((p) => p.id === ui.activeId);
      if (proj) {
        renderSpecSheet(body, titleEl, subEl, proj, startups);
        return;
      }
      ui.activeId = null;
    }

    if (titleEl) titleEl.textContent = 'Deep-Tech Projects & Domain Fundamentals';
    if (subEl) subEl.textContent = `${projects.length} hiring-grade blueprints + core math, hardware, firmware & interview fundamentals across all 10 domains.`;

    const q = ui.query.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (ui.sector !== 'all' && p.sector !== ui.sector) return false;
      if (ui.level !== 'all' && p.level !== ui.level) return false;
      if (q) {
        const hay = [
          p.title, p.problem, getSectorMeta(p.sector).label, p.level,
          p.architecture || '', ...(p.fundamentals || []),
          ...(p.specs || []), ...(p.bom || []),
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const startedCount = projects.filter((p) => getDoneSet(p).size > 0).length;

    body.innerHTML = `
      <div class="p2-shell">
        <div class="p2-tabs" role="tablist">
          <button type="button" class="p2-tab ${ui.sector === 'all' ? 'active' : ''}" data-p2-sec="all">All (${projects.length})</button>
          ${sectors.map((s) => `
            <button type="button" class="p2-tab ${ui.sector === s.id ? 'active' : ''}" data-p2-sec="${s.id}">
              <span class="p2-dot" style="background:${s.color}"></span>${esc(s.short)}
            </button>
          `).join('')}
        </div>

        ${ui.sector !== 'all' ? renderFundamentalsPanel(ui.sector) : `
          <div class="p2-fund-hint">
            <span class="p2-hint-badge">TIP</span>
            <span>Click any domain tab above (Space, Defence, Robotics, EV, Silicon, AI, BioTech, Materials, IIoT, CleanTech) to unlock its <strong>Core Fundamentals Required</strong> &amp; real technical interview traps.</span>
          </div>
        `}

        <div class="p2-toolbar">
          <input id="p2Search" class="p2-search" type="search" placeholder="Search STM32, RISC-V, CUDA, FOC, BMS, PTP, PCR, CLT, OpenLane, SDR..." value="${esc(ui.query)}" />
          <div class="p2-seg" role="group" aria-label="Filter by level">
            <button type="button" class="${ui.level === 'all' ? 'active' : ''}" data-p2-lvl="all">All</button>
            <button type="button" class="${ui.level === 'Intermediate' ? 'active' : ''}" data-p2-lvl="Intermediate">Intermediate</button>
            <button type="button" class="${ui.level === 'Advanced' ? 'active' : ''}" data-p2-lvl="Advanced">Advanced</button>
            <button type="button" class="${ui.level === 'Capstone' ? 'active' : ''}" data-p2-lvl="Capstone">Capstone</button>
          </div>
          <span class="p2-summary-pill">${startedCount}/${projects.length} started</span>
        </div>

        <div class="p2-table">
          <div class="p2-row-head">
            <span>Project &amp; Key Target Spec</span>
            <span>Sector</span>
            <span>Level</span>
            <span>Est. Cost</span>
            <span>Milestones</span>
            <span style="text-align:right">Blueprint</span>
          </div>
          ${filtered.length ? filtered.map((p) => {
            const sec = getSectorMeta(p.sector);
            const done = getDoneSet(p).size;
            const total = p.milestones.length;
            const pct = Math.round((done / total) * 100);
            const lvlCls = p.level === 'Capstone' ? 'cap' : (p.level === 'Advanced' ? 'adv' : 'mid');
            return `
              <div class="p2-row" data-p2-open="${p.id}" role="button" tabindex="0">
                <div class="p2-row-main">
                  <span class="p2-row-title">${esc(p.title)}</span>
                  <span class="p2-row-sub">${esc(p.problem)}</span>
                  <span class="p2-spec-tag">${esc(p.specs[0])}</span>
                </div>
                <div><span class="badge" style="background:${sec.soft};color:${sec.color};font-size:10px">${esc(sec.short)}</span></div>
                <div><span class="p2-lvl ${lvlCls}">${esc(p.level)}</span></div>
                <div class="p2-cost">${esc(p.estCost)}<div class="p2-prog-txt">${esc(p.duration)}</div></div>
                <div class="p2-prog-wrap">
                  <div class="p2-prog-bar"><div class="p2-prog-fill" style="width:${pct}%;background:${sec.color}"></div></div>
                  <span class="p2-prog-txt">${done}/${total} done</span>
                </div>
                <div class="p2-cta">Open →</div>
              </div>
            `;
          }).join('') : `<div class="empty-state" style="padding:28px">No matching projects. Try clearing filters.</div>`}
        </div>
      </div>
    `;

    body.querySelectorAll('[data-p2-sec]').forEach((b) => {
      b.addEventListener('click', () => { ui.sector = b.dataset.p2Sec; render(); });
    });
    body.querySelector('#p2ToggleFundBtn')?.addEventListener('click', () => {
      ui.showFundamentals = !ui.showFundamentals;
      render();
    });
    body.querySelectorAll('[data-p2-lvl]').forEach((b) => {
      b.addEventListener('click', () => { ui.level = b.dataset.p2Lvl; render(); });
    });
    const searchEl = document.getElementById('p2Search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        ui.query = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const next = document.getElementById('p2Search');
        if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      });
    }
    body.querySelectorAll('[data-p2-open]').forEach((row) => {
      const go = () => { ui.activeId = row.dataset.p2Open; render(); body.scrollTop = 0; };
      row.addEventListener('click', go);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  function renderSpecSheet(body, titleEl, subEl, p, startups) {
    const sec = getSectorMeta(p.sector);
    const doneSet = getDoneSet(p);
    const total = p.milestones.length;
    const pct = Math.round((doneSet.size / total) * 100);
    const targetList = (p.targetStartups || []).map((id) => startups.find((s) => s.id === id)).filter(Boolean);

    if (titleEl) titleEl.textContent = p.title;
    if (subEl) subEl.textContent = `${sec.label} · ${p.level} · Engineering Spec Sheet`;

    body.innerHTML = `
      <div class="p2-shell">
        <div class="p2-bp-top">
          <button type="button" id="p2BackBtn" class="btn-secondary">← All Projects</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="p2DomainFundBtn" class="btn-secondary">${esc(sec.short)} Fundamentals</button>
            <button type="button" class="btn-primary" id="p2MapSecBtn">Filter ${esc(sec.short)} on Map ↗</button>
          </div>
        </div>

        <div class="p2-meta-strip">
          <div class="p2-kpi"><span class="p2-kpi-label">Sector</span><span class="p2-kpi-val" style="color:${sec.color}">${esc(sec.label)}</span></div>
          <div class="p2-kpi"><span class="p2-kpi-label">Level</span><span class="p2-kpi-val">${esc(p.level)}</span></div>
          <div class="p2-kpi"><span class="p2-kpi-label">Est. Cost / Duration</span><span class="p2-kpi-val">${esc(p.estCost)} · ${esc(p.duration)}</span></div>
          <div class="p2-kpi"><span class="p2-kpi-label">Progress</span><span class="p2-kpi-val" style="color:${sec.color}">${doneSet.size}/${total} (${pct}%)</span></div>
        </div>

        <div class="p2-card">
          <h4>Engineering Problem</h4>
          <p class="p2-problem">${esc(p.problem)}</p>
        </div>

        ${p.architecture ? `
        <div class="p2-card p2-arch-card">
          <h4>System Signal / Data Architecture</h4>
          <div class="p2-arch-flow">${esc(p.architecture)}</div>
        </div>` : ''}

        ${(p.fundamentals && p.fundamentals.length) ? `
        <div class="p2-card">
          <h4>Strong Fundamentals Required Before Starting</h4>
          <div class="p2-fund-chips">
            ${p.fundamentals.map((fl) => `<span class="p2-fund-chip" style="border-color:${sec.color}44;background:${sec.soft};color:${sec.color}">${esc(fl)}</span>`).join('')}
          </div>
        </div>` : ''}

        <div class="p2-card">
          <h4>Target Pass / Fail Specs</h4>
          <div class="p2-spec-grid">
            ${p.specs.map((sp) => `<div class="p2-spec-box">${esc(sp)}</div>`).join('')}
          </div>
        </div>

        <div class="p2-two-col">
          <div class="p2-card">
            <h4>Hardware / Stack BOM</h4>
            <ul class="p2-list">${p.bom.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
          </div>
          <div class="p2-card">
            <h4>Required Proof (What Recruiters Verify)</h4>
            <p class="p2-problem" style="font-size:11.6px">${esc(p.proof)}</p>
          </div>
        </div>

        <div class="p2-card">
          <h4>Build Milestones (Check off — saved in your browser)</h4>
          <div class="p2-milestones">
            ${p.milestones.map((m, idx) => `
              <label class="p2-ms ${doneSet.has(idx) ? 'done' : ''}">
                <input type="checkbox" data-p2-ms="${idx}" ${doneSet.has(idx) ? 'checked' : ''} />
                <span><span class="p2-ms-phase">${esc(m.phase)}</span>${esc(m.task)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        ${p.interviewCheck ? `
        <div class="p2-card p2-int-card">
          <h4>Interview Question to Master for This Project</h4>
          <p class="p2-int-q">&ldquo;${esc(p.interviewCheck)}&rdquo;</p>
        </div>` : ''}

        <div class="p2-card p2-bullet-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <h4 style="margin:0">Resume Bullet (Replace With Your Measured Numbers)</h4>
            <button type="button" id="p2CopyBullet" class="rlc-btn" style="background:#1e293b;color:#fff;border-color:#334155">Copy</button>
          </div>
          <p class="p2-bullet-txt">${esc(p.resumeBullet)}</p>
        </div>

        ${targetList.length ? `
        <div class="p2-card">
          <h4>Startups Hiring for This Stack</h4>
          <div class="dist-chip-row">
            ${targetList.map((s) => `
              <button type="button" class="dist-chip" data-p2-jump="${s.id}">
                <span>${esc(s.name)}</span>
                <span class="cnt">${esc(s.city)}</span>
              </button>
            `).join('')}
          </div>
        </div>` : ''}
      </div>
    `;

    document.getElementById('p2BackBtn')?.addEventListener('click', () => {
      ui.activeId = null;
      render();
      body.scrollTop = 0;
    });
    document.getElementById('p2DomainFundBtn')?.addEventListener('click', () => {
      ui.sector = p.sector;
      ui.showFundamentals = true;
      ui.activeId = null;
      render();
      body.scrollTop = 0;
    });
    document.getElementById('p2MapSecBtn')?.addEventListener('click', () => {
      close();
      if (ui.onFilterSector) ui.onFilterSector(p.sector);
    });
    body.querySelectorAll('[data-p2-ms]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const idx = Number(chk.dataset.p2Ms);
        const cur = getProgressMap();
        const set = new Set(Array.isArray(cur[p.id]) ? cur[p.id] : []);
        if (chk.checked) set.add(idx); else set.delete(idx);
        cur[p.id] = [...set];
        saveJson(PROGRESS_KEY, cur);
        render();
      });
    });
    document.getElementById('p2CopyBullet')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(p.resumeBullet).then(
        () => ui.showToast('Resume bullet copied!'),
        () => ui.showToast('Select text to copy')
      );
    });
    body.querySelectorAll('[data-p2-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.p2Jump;
        close();
        if (ui.onJumpStartup) ui.onJumpStartup(sid);
      });
    });
  }

  window.ProjectsLab = {
    open,
    close,
    getMatchingProjects: () => [],
    getCompletedCount: (p) => getDoneSet(p).size,
  };
})();

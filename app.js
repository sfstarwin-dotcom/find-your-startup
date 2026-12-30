/* ==========================================================================
   TN DeepTech Satellite Map — Funding-Sized Bubbles & Anti-Fraud Hiring
   Free Esri World Imagery + Roads + Place Labels (Zero API key required)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'south_india_deeptech_v6';
  const SAVED_KEY = 'find_your_startup_saved_v1';
  const VID_KEY = 'fys_vid_v1';
  const VISIT_SESS_KEY = 'fys_visit_counted_v1';
  const STATES = window.SOUTH_STATES || [{ id: 'all', label: 'All South', short: 'All', lat: 13.05, lng: 78.55, zoom: 6 }];
  const SECTORS = window.TN_SECTORS;
  const CITIES = window.TN_CITIES;
  const STAGE_META = window.TN_STAGE_META;
  // Distinct, satellite-legible color per funding stage (zero green clash with Careers Live ring)
  const STAGE_COLORS = {
    'Pre-Seed / Grant':  { color: '#64748B', soft: '#F1F5F9', text: '#334155', short: 'Pre-Seed' },
    'Bootstrapped':      { color: '#0F766E', soft: '#CCFBF1', text: '#115E59', short: 'Bootstrapped' },
    'Seed':              { color: '#0891B2', soft: '#CFFAFE', text: '#155E75', short: 'Seed' },
    'Series A':          { color: '#2563EB', soft: '#DBEAFE', text: '#1E40AF', short: 'Series A' },
    'Series B':          { color: '#D97706', soft: '#FEF3C7', text: '#92400E', short: 'Series B' },
    'Series C':          { color: '#EA580C', soft: '#FFEDD5', text: '#9A3412', short: 'Series C' },
    'Acquired':          { color: '#DB2777', soft: '#FCE7F3', text: '#9D174D', short: 'Acquired' },
    'Growth / Series F': { color: '#7C3AED', soft: '#EDE9FE', text: '#5B21B6', short: 'Series F' },
    'Public (Listed)':   { color: '#DC2626', soft: '#FEE2E2', text: '#991B1B', short: 'Listed' },
  };
  const getStageStyle = (stage) => STAGE_COLORS[stage] || STAGE_COLORS['Seed'];
  const sectorMap = Object.fromEntries(SECTORS.map(s => [s.id, s]));

  const state = {
    startups: loadStartups(),
    savedIds: loadSavedIds(),
    filters: {
      stateName: 'all',
      city: 'all',
      entityType: 'all', // 'all' | 'startup' | 'company'
      sector: 'all',
      stage: 'all',
      tier: 'all',
      profit: 'all',
      hiringStatus: 'all',
      incubator: 'all', // 'all' | 'exclude' | 'only' | 'any'
      firmwareOnly: false,
      hiringVerifiedOnly: false,
      showEarlyStage: false,
      savedOnly: false,
      query: '',
    },
    selectedId: null,
    hoveredId: null,
    pickingPin: false,
    pickedCoords: { lat: 12.9918, lng: 80.2035 },
    editingId: null,
    sidebarCollapsed: false,
    visitorStats: { totalVisits: null, uniqueVisitors: null, subscribers: null },
  };

  let map = null;
  let bubbleLayer = null;
  let toastTimer = null;
  const els = {};

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    initSatelliteMap();
    populateFormSelects();
    bindEvents();
    renderAll();
    handleDeepLink();
    initCreatorEasterEgg();
    trackVisitor();
    window.AuthGate?.init?.({
      showToast,
      onAuthenticated: (user) => {
        if (els.alName && !els.alName.value && user?.name) els.alName.value = user.name;
        if (els.alEmail && !els.alEmail.value && user?.email) els.alEmail.value = user.email;
      },
    });
  }

  function cacheElements() {
    const ids = [
      'app', 'map', 'searchInput', 'liveCountLabel', 'statePills', 'cityPills', 'sectorPills',
      'clearFiltersBtn', 'clearSectorBtn', 'clearAllFiltersBtn', 'stageFilter', 'tierFilter', 'profitFilter', 'incubatorFilter', 'hiringStatusFilter', 'firmwareToggle', 'hiringToggle', 'earlyStageToggle',
      'surpriseBtn', 'jobsBtn', 'projectsBtn', 'insightsBtn', 'alertsBtn', 'savedFilterBtn', 'savedCountText',
      'jobsBackdrop', 'closeJobsBtn',
      'projectsBackdrop', 'closeProjectsBtn',
      'alertsBackdrop', 'closeAlertsBtn', 'cancelAlertsBtn', 'alertsForm', 'alName', 'alEmail', 'alInterest', 'alState', 'alConsent', 'alStatusMsg', 'alSubmitBtn',
      'insightsBackdrop', 'closeInsightsBtn', 'insightsBody', 'exportCsvBtn',
      'resultCountLabel', 'resetDataBtn', 'startupList', 'collapseSidebarBtn',
      'toggleSidebarBtn', 'sidebar', 'zoomInBtn', 'zoomOutBtn', 'recenterBtn',
      'detailDrawer', 'drawerBadgeRow', 'drawerSaveBtn', 'drawerShareBtn',
      'drawerContent', 'closeDrawerBtn', 'stageLegend',
      'openSubmitBtn', 'modalBackdrop', 'modalTitle', 'closeModalBtn', 'cancelModalBtn',
      'applyBackdrop', 'closeApplyBtn', 'applyModalTitle', 'applyModalSub', 'applyModalBody',
      'startupForm', 'fName', 'fSector', 'fStage', 'fFunding', 'fTier', 'fState', 'fCity', 'fArea',
      'fInvestors', 'fAngels',
      'fTagline', 'fProduct', 'fClients', 'fRoles', 'fSkills', 'fWebsite', 'fCareers', 'fHiringVerified',
      'fCoordReadout', 'pickOnMapBtn', 'submitFormBtn', 'pickBanner', 'cancelPickBtn',
      'floatTooltip', 'toast'
    ];
    ids.forEach(id => { els[id] = document.getElementById(id); });
  }

  function loadSavedIds() {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch (_) {}
    return new Set();
  }

  function persistSavedIds() {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify([...state.savedIds])); } catch (_) {}
  }

  function toggleSaved(id) {
    const s = state.startups.find(i => i.id === id);
    if (!s) return;
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      showToast(`Removed ${s.name} from shortlist`);
    } else {
      state.savedIds.add(id);
      showToast(`Saved ${s.name} to shortlist`);
    }
    persistSavedIds();
    updateSavedUi();
    renderStartupList(getFilteredStartups());
  }

  function updateSavedUi() {
    els.savedCountText.textContent = String(state.savedIds.size);
    els.savedFilterBtn.classList.toggle('active', state.filters.savedOnly);
    const isSelSaved = Boolean(state.selectedId && state.savedIds.has(state.selectedId));
    els.drawerSaveBtn.classList.toggle('is-starred', isSelSaved);
    els.drawerSaveBtn.setAttribute('aria-pressed', String(isSelSaved));
    els.drawerSaveBtn.setAttribute('aria-label', isSelSaved ? 'Remove from shortlist' : 'Save startup');
    els.drawerSaveBtn.setAttribute('title', isSelSaved ? 'Remove from shortlist (S)' : 'Save to shortlist (S)');
    const lbl = document.getElementById('drawerSaveLabel');
    if (lbl) lbl.textContent = isSelSaved ? 'Remove from shortlist' : 'Save';
  }

  function handleDeepLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const targetId = params.get('startup');
      if (targetId && state.startups.some(s => s.id === targetId)) {
        setTimeout(() => selectStartup(targetId, true), 450);
      }
    } catch (_) {}
  }

  function loadStartups() {
    const fresh = window.TN_INITIAL_STARTUPS || [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Drop removed built-in records and refresh canonical fields from window.TN_INITIAL_STARTUPS
          const freshById = new Map(fresh.map(x => [x.id, x]));
          const seen = new Set();
          const hydrated = parsed
            .filter(s => s && (freshById.has(s.id) || String(s.id || '').startsWith('custom_')))
            .map(s => {
              seen.add(s.id);
              const canonical = freshById.get(s.id);
              const tech = window.NEW_TECH_MAP?.[s.id];
              const emailRec = window.VERIFIED_EMAIL_MAP?.[s.id];
              const invRec = window.INVESTORS_MAP?.[s.id];
              const roleFix = window.ROLE_FIXES_MAP?.[s.id];
              const contactRec = window.CONTACTS_MAP?.[s.id];
              return {
                ...s,
                ...(canonical || {}),
                ...(roleFix || {}),
                newTech: roleFix?.newTech || canonical?.newTech || s.newTech || tech,
                applyEmail: contactRec?.companyEmail || canonical?.applyEmail || s.applyEmail || emailRec?.email,
                applyEmailKind: contactRec?.companyEmailKind || canonical?.applyEmailKind || s.applyEmailKind || emailRec?.kind,
                lastChecked: canonical?.lastChecked || emailRec?.lastChecked || '',
                ceo: contactRec?.ceo || canonical?.ceo || s.ceo || '',
                ceoEmail: contactRec?.ceoEmail || canonical?.ceoEmail || s.ceoEmail || '',
                investors: canonical?.investors || s.investors || invRec?.investors || '',
                angels: canonical?.angels || s.angels || invRec?.angels || '',
                entityType: canonical?.entityType || s.entityType || 'startup',
                entityLabel: canonical?.entityLabel || s.entityLabel || 'Deep-Tech Startup',
              };
            });
          fresh.forEach(s => { if (!seen.has(s.id)) hydrated.push(structuredClone(s)); });
          return hydrated;
        }
      }
    } catch (_) {}
    return structuredClone(fresh);
  }

  function saveStartups() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.startups)); } catch (_) {}
  }

  function getBubbleSize(stage) {
    return (STAGE_META[stage]?.size) || 26;
  }

  function getStageRank(stage) {
    return (STAGE_META[stage]?.rank) || 1;
  }

  function getInitials(name) {
    return name.replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase() || 'TN';
  }

  /* ========================================================================
     Free Esri Satellite Map ONLY (Zero API Key, Zero CARTO)
     ======================================================================== */
  function initSatelliteMap() {
    if (typeof window.L === 'undefined') {
      if (els.map) {
        els.map.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#e2e8f0;font-size:13px;"><div><strong>Map library failed to load (CDN unreachable)</strong><br/><span style="opacity:.78;font-size:12px;">The startup directory, Projects Lab, Insights, and Resume Apply still work normally.</span></div></div>';
      }
      return;
    }
    map = L.map('map', {
      center: [13.05, 78.55],
      zoom: 6,
      minZoom: 5,
      maxZoom: 19,
      zoomControl: false,
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
      maxZoom: 19,
    }).addTo(map);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      opacity: 0.72,
    }).addTo(map);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
    }).addTo(map);

    bubbleLayer = L.layerGroup().addTo(map);

    map.on('zoomend', () => renderBubbles(getFilteredStartups()));

    map.on('click', (e) => {
      if (state.pickingPin) {
        const lat = Number(e.latlng.lat.toFixed(5));
        const lng = Number(e.latlng.lng.toFixed(5));
        state.pickedCoords = { lat, lng };
        els.fCoordReadout.textContent = `${lat}, ${lng}`;
        stopPinPicking(true);
        showToast('Exact location updated');
      }
    });
  }

  /* ========================================================================
     Filters
     ======================================================================== */
  /* ========================================================================
     "Early-stage, no hiring signal" classifier (hides by default, never deletes)
     ======================================================================== */
  const EARLY_STAGE_RX = /\b(idea|incubat|pre-seed|bootstrapped)\b/i;
  const ATS_HOST_RX = /zohorecruit|keka\.com|workable\.com|ashbyhq\.com|freshteam\.com|mynexthire|kula\.ai|lever\.co|greenhouse\.io|instahyre\.com|wellfound\.com|smartrecruiters|bamboohr|darwinbox|linkedin\.com\/company\/.*\/jobs/i;
  const CAREERS_PATH_RX = /career|job|hiring|join|work-with-us|opening|talent|people|position/i;
  const HIRING_EMAIL_LOCAL_RX = /career|hr|job|talent|join|people|hiring|recruit|resume|humancapital/i;
  const GENERIC_EMAIL_LOCAL_RX = /^(sales|support|marketing|enquiries|enquiry|info|hello|contact|contacts|admin|business|care|team|communications?|echo)$/;

  function hasRealCareersPage(s) {
    const ld = window.LIVE_ROLES_MAP?.[s.id];
    const cand = String(ld?.boardUrl || s.careersUrl || s.careers || '').trim();
    if (!/^https?:\/\//i.test(cand)) return false;
    if (ATS_HOST_RX.test(cand)) return true;
    try {
      const pc = new URL(cand);
      const pw = /^https?:\/\//i.test(String(s.website || '')) ? new URL(s.website) : null;
      const hostC = pc.hostname.toLowerCase().replace(/^www\./, '');
      const hostW = pw ? pw.hostname.toLowerCase().replace(/^www\./, '') : '';
      const pathC = pc.pathname.replace(/\/+$/, '').toLowerCase();
      if (hostC && hostW && hostC !== hostW && /career|job|hiring|join|talent/i.test(cand)) return true;
      if (pathC && !['', '/index.html', '/home'].includes(pathC) && CAREERS_PATH_RX.test(pathC)) return true;
    } catch (_) {}
    return false;
  }

  function hasVerifiedHiringEmail(s) {
    const c = window.CONTACTS_MAP?.[s.id];
    const e = window.VERIFIED_EMAIL_MAP?.[s.id];
    const raw = `${c?.companyEmail || ''} ${s.applyEmail || ''} ${e?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`;
    const m = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const em = c?.companyEmail || s.applyEmail || e?.email || (m ? m[0] : '');
    if (!em) return false;
    const localPart = (em.split('@')[0] || '').toLowerCase();
    if (GENERIC_EMAIL_LOCAL_RX.test(localPart)) return false;
    const kind = String(c?.companyEmailKind || s.applyEmailKind || e?.kind || '');
    return HIRING_EMAIL_LOCAL_RX.test(`${kind} ${localPart}`);
  }

  function getEarlyStageReason(s) {
    if (!s) return null;
    if ((s.entityType || 'startup') !== 'startup') return null;
    const stage = String(s.stage || '');
    if (!EARLY_STAGE_RX.test(stage)) return null;
    const ld = window.LIVE_ROLES_MAP?.[s.id];
    if (Array.isArray(ld?.roles) && ld.roles.length > 0) return null;
    if (hasRealCareersPage(s)) return null;
    if (hasVerifiedHiringEmail(s)) return null;
    const c = window.CONTACTS_MAP?.[s.id];
    const e = window.VERIFIED_EMAIL_MAP?.[s.id];
    const anyEmail = c?.companyEmail || s.applyEmail || e?.email || '';
    const emailReason = anyEmail ? `general contact email only (${anyEmail})` : 'no hiring email';
    return `${stage} · no job openings · ${emailReason} · careers link is homepage`;
  }

  function isEarlyStageNoSignal(s) {
    return Boolean(getEarlyStageReason(s));
  }

  function matchesNameOrAlias(s, q) {
    if (!q) return false;
    if (String(s.name || '').toLowerCase().includes(q)) return true;
    return Array.isArray(s.aliases) && s.aliases.some(a => String(a || '').toLowerCase().includes(q));
  }

  window.getEarlyStageReason = getEarlyStageReason;
  window.isEarlyStageNoSignal = isEarlyStageNoSignal;

  function getFilteredStartups() {
    const q = state.filters.query.trim().toLowerCase();
    return state.startups.filter(s => {
      const sState = s.state || 'Tamil Nadu';
      const sEntity = s.entityType || 'startup';
      const isSaved = state.savedIds.has(s.id);
      const isHiddenEarly = !state.filters.showEarlyStage && state.filters.incubator === 'all' && isEarlyStageNoSignal(s);
      if (isHiddenEarly && !isSaved && !(q && matchesNameOrAlias(s, q))) return false;
      if (state.filters.incubator !== 'all') {
        const inc = window.getIncubatorStatus ? window.getIncubatorStatus(s) : 'none';
        if (state.filters.incubator === 'exclude' && inc === 'only') return false;
        if (state.filters.incubator === 'only' && inc !== 'only') return false;
        if (state.filters.incubator === 'any' && inc === 'none') return false;
      }
      if (state.filters.entityType !== 'all' && sEntity !== state.filters.entityType) return false;
      if (state.filters.stateName !== 'all' && sState !== state.filters.stateName) return false;
      if (state.filters.city !== 'all' && s.city !== state.filters.city) return false;
      if (state.filters.sector !== 'all' && s.sector !== state.filters.sector) return false;
      if (state.filters.stage !== 'all' && s.stage !== state.filters.stage) return false;
      if (state.filters.tier !== 'all' && s.tier !== state.filters.tier) return false;
      if (state.filters.profit !== 'all') {
        const bucket = window.getProfitBucket ? window.getProfitBucket(s) : 'unverified';
        if (state.filters.profit === 'profitable') {
          if (!['1_50', '50_250', '250_1000', '1000_plus'].includes(bucket)) return false;
        } else if (bucket !== state.filters.profit) {
          return false;
        }
      }
      if (state.filters.firmwareOnly && !(window.isFirmwareOrg ? window.isFirmwareOrg(s) : false)) return false;
      if (state.filters.hiringStatus !== 'all') {
        const ld = window.LIVE_ROLES_MAP?.[s.id];
        const isSynced = Boolean(ld?.liveSynced && ld?.roles?.length);
        const hasSnap = Boolean(!isSynced && ld?.roles?.length);
        if (state.filters.hiringStatus === 'synced' && !isSynced) return false;
        if (state.filters.hiringStatus === 'snapshot' && !hasSnap) return false;
        if (state.filters.hiringStatus === 'verified_contact' && !s.hiringVerified) return false;
        if (state.filters.hiringStatus === 'unverified' && (isSynced || hasSnap || s.hiringVerified)) return false;
      }
      if (state.filters.hiringVerifiedOnly && !s.hiringVerified) return false;
      if (state.filters.savedOnly && !state.savedIds.has(s.id)) return false;
      if (q) {
        const hay = [
          s.name, ...(Array.isArray(s.aliases) ? s.aliases : []), sState, s.city, s.area, s.stage, s.fundingTotal || '', s.tagline,
          s.investors || window.INVESTORS_MAP?.[s.id]?.investors || '',
          s.angels || window.INVESTORS_MAP?.[s.id]?.angels || '',
          s.product || '', s.newTech || '', s.clients || '',
          s.roles || '', s.applyEmail || '', window.VERIFIED_EMAIL_MAP?.[s.id]?.email || '',
          s.ceo || window.CONTACTS_MAP?.[s.id]?.ceo || '',
          s.ceoEmail || window.CONTACTS_MAP?.[s.id]?.ceoEmail || '',
          ...(window.LIVE_ROLES_MAP?.[s.id]?.roles || []).map(r => `${r.title} ${r.dept || ''} ${r.location || ''}`),
          s.officialDomain || '', s.source || '',
          sectorMap[s.sector]?.label || '', ...(s.skills || [])
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function hasActiveFilters() {
    const f = state.filters;
    return f.entityType !== 'all' || f.stateName !== 'all' || f.city !== 'all' || f.sector !== 'all' || f.stage !== 'all' ||
      f.tier !== 'all' || f.profit !== 'all' || f.incubator !== 'all' || f.hiringStatus !== 'all' || f.firmwareOnly || f.hiringVerifiedOnly || f.showEarlyStage || f.savedOnly || f.query.trim().length > 0;
  }

  /* ========================================================================
     Render UI & Funding-Sized Satellite Bubbles
     ======================================================================== */
  function renderAll() {
    const filtered = getFilteredStartups();
    const earlyNoSignalTotal = state.startups.filter(isEarlyStageNoSignal).length;
    const defaultHiddenCount = state.filters.showEarlyStage
      ? 0
      : state.startups.filter(s => isEarlyStageNoSignal(s) && !state.savedIds.has(s.id)).length;
    const visibleCatalog = state.filters.showEarlyStage
      ? state.startups
      : state.startups.filter(s => !isEarlyStageNoSignal(s) || state.savedIds.has(s.id));
    const totalS = visibleCatalog.filter(s => (s.entityType || 'startup') === 'startup').length;
    const totalC = visibleCatalog.length - totalS;
    els.liveCountLabel.textContent = defaultHiddenCount > 0
      ? `${totalS} startups · ${totalC} companies · ${defaultHiddenCount} early-stage hidden`
      : `${totalS} startups · ${totalC} companies · South India`;
    if (els.earlyStageToggle) {
      els.earlyStageToggle.textContent = state.filters.showEarlyStage
        ? `Showing early-stage startups (${earlyNoSignalTotal}) · Hide`
        : `Show early-stage startups (${earlyNoSignalTotal})`;
      els.earlyStageToggle.classList.toggle('active', state.filters.showEarlyStage);
      els.earlyStageToggle.setAttribute('aria-pressed', String(state.filters.showEarlyStage));
    }
    const activeNoun = state.filters.entityType === 'startup'
      ? (filtered.length === 1 ? 'startup' : 'startups')
      : state.filters.entityType === 'company'
        ? (filtered.length === 1 ? 'company' : 'companies')
        : (filtered.length === 1 ? 'entry' : 'deep-tech');
    els.resultCountLabel.textContent = (!state.filters.showEarlyStage && state.filters.incubator === 'all' && !state.filters.query.trim() && defaultHiddenCount > 0)
      ? `${filtered.length} ${activeNoun} · ${defaultHiddenCount} hidden`
      : `${filtered.length} ${activeNoun}`;
    els.clearFiltersBtn.classList.toggle('hidden', !hasActiveFilters());
    if (els.clearSectorBtn) els.clearSectorBtn.classList.toggle('hidden', state.filters.sector === 'all');
    if (els.clearAllFiltersBtn) els.clearAllFiltersBtn.classList.toggle('hidden', !hasActiveFilters());
    if (els.incubatorFilter) els.incubatorFilter.value = state.filters.incubator;
    if (els.hiringStatusFilter) els.hiringStatusFilter.value = state.filters.hiringStatus;
    if (els.profitFilter) els.profitFilter.value = state.filters.profit;
    if (els.firmwareToggle) {
      const fwCount = state.startups.filter(s => window.isFirmwareOrg ? window.isFirmwareOrg(s) : false).length;
      els.firmwareToggle.textContent = `Firmware / Embedded (${fwCount})`;
      els.firmwareToggle.classList.toggle('active', state.filters.firmwareOnly);
    }

    updateSavedUi();
    renderEntityToggle();
    renderStatePills();
    renderCityPills();
    renderSectorPills();
    renderStageLegend();
    renderStartupList(filtered);
    renderBubbles(filtered);

    if (state.selectedId) {
      const s = state.startups.find(i => i.id === state.selectedId);
      if (s) renderDetailDrawer(s);
      else closeDrawer();
    }
  }

  function getDefaultVisiblePool() {
    return state.filters.showEarlyStage
      ? state.startups
      : state.startups.filter(s => !isEarlyStageNoSignal(s) || state.savedIds.has(s.id));
  }

  function renderEntityToggle() {
    const el = document.getElementById('entitySeg');
    if (!el) return;
    const pool = getDefaultVisiblePool();
    const scoped = pool.filter(s => {
      const st = s.state || 'Tamil Nadu';
      if (state.filters.stateName !== 'all' && st !== state.filters.stateName) return false;
      return true;
    });
    const cntAll = scoped.length;
    const cntStartups = scoped.filter(s => (s.entityType || 'startup') === 'startup').length;
    const cntCompanies = cntAll - cntStartups;
    el.innerHTML = `
      <button type="button" class="entity-seg-btn ${state.filters.entityType === 'all' ? 'active' : ''}" data-entity="all">All <span class="es-cnt">${cntAll}</span></button>
      <button type="button" class="entity-seg-btn ${state.filters.entityType === 'startup' ? 'active' : ''}" data-entity="startup">Startups <span class="es-cnt">${cntStartups}</span></button>
      <button type="button" class="entity-seg-btn ${state.filters.entityType === 'company' ? 'active' : ''}" data-entity="company">Companies <span class="es-cnt">${cntCompanies}</span></button>
    `;
  }

  function renderStatePills() {
    if (!els.statePills) return;
    const pool = getDefaultVisiblePool();
    const entScoped = state.filters.entityType === 'all'
      ? pool
      : pool.filter(s => (s.entityType || 'startup') === state.filters.entityType);
    const counts = {};
    entScoped.forEach(s => {
      const st = s.state || 'Tamil Nadu';
      counts[st] = (counts[st] || 0) + 1;
    });
    els.statePills.innerHTML = STATES.map(st => {
      const cnt = st.id === 'all' ? entScoped.length : (counts[st.id] || 0);
      return `<button type="button" class="state-pill ${state.filters.stateName === st.id ? 'active' : ''}" data-state="${escapeHtml(st.id)}" title="${escapeHtml(st.label)}"><span>${escapeHtml(st.short)}</span><span class="cnt">${cnt}</span></button>`;
    }).join('');
  }

  function renderCityPills() {
    const entScoped = state.filters.entityType === 'all'
      ? state.startups
      : state.startups.filter(s => (s.entityType || 'startup') === state.filters.entityType);
    const scoped = state.filters.stateName === 'all'
      ? entScoped
      : entScoped.filter(s => (s.state || 'Tamil Nadu') === state.filters.stateName);
    const counts = {};
    scoped.forEach(s => { counts[s.city] = (counts[s.city] || 0) + 1; });

    els.cityPills.innerHTML = CITIES.map(c => {
      const cnt = c.id === 'all' ? scoped.length : (counts[c.id] || 0);
      if (c.id !== 'all' && cnt === 0) return '';
      if (c.id === 'all' && state.filters.stateName !== 'all') {
        const stShort = STATES.find(st => st.id === state.filters.stateName)?.short || state.filters.stateName;
        return `<button type="button" class="city-pill ${state.filters.city === c.id ? 'active' : ''}" data-city="${escapeHtml(c.id)}"><span>All ${escapeHtml(stShort)}</span><span class="cnt">${cnt}</span></button>`;
      }
      return `<button type="button" class="city-pill ${state.filters.city === c.id ? 'active' : ''}" data-city="${escapeHtml(c.id)}"><span>${escapeHtml(c.label)}</span><span class="cnt">${cnt}</span></button>`;
    }).join('');
  }

  function renderSectorPills() {
    els.sectorPills.innerHTML = SECTORS.map(sec => `
      <button type="button" class="sector-chip ${state.filters.sector === sec.id ? 'active' : ''}" data-sector="${sec.id}"
        style="--chip-color:${sec.color};--chip-soft:${sec.soft};" title="${sec.label}">
        <span class="swatch" style="background:${sec.color}"></span>
        <span class="name">${sec.short}</span>
      </button>
    `).join('');
  }

  function renderStageLegend() {
    if (!els.stageLegend) return;
    const order = [
      'Pre-Seed / Grant', 'Bootstrapped', 'Seed', 'Series A',
      'Series B', 'Series C', 'Acquired', 'Growth / Series F', 'Public (Listed)'
    ];
    const items = order.map(st => {
      const m = getStageStyle(st);
      const sz = Math.round(9 + (getStageRank(st) - 1) * 2.1);
      const isActive = state.filters.stage === st;
      return `<button type="button" class="leg-btn ${isActive ? 'active' : ''}" data-leg-stage="${escapeHtml(st)}" title="Filter to ${escapeHtml(st)}">
        <span class="b-sample" style="width:${sz}px;height:${sz}px;background:${m.color}"></span>
        <span>${escapeHtml(m.short)}</span>
      </button>`;
    }).join('');
    els.stageLegend.innerHTML = `<span class="leg-title">Stage = Color &amp; Size</span>${items}<span class="leg-sep"></span><span class="leg-item"><span class="ring-ver"></span>Careers Live</span>`;
  }

  function renderStartupList(filtered) {
    if (!filtered.length) {
      const q = (state.filters.query || '').trim().toLowerCase();
      if (isCreatorQuery(q)) {
        els.startupList.innerHTML = `
          <div class="creator-inline-card" id="creatorInlineCard" role="button" tabindex="0">
            <div class="creator-inline-title"><span class="creator-inline-badge">He</span>isenberg</div>
            <p class="creator-inline-sub">Made by <strong>Starwin</strong></p>
            <p class="creator-inline-note">&ldquo;Say my name.&rdquo; Click to open signature.</p>
          </div>`;
        const card = document.getElementById('creatorInlineCard');
        if (card) {
          card.addEventListener('click', openCreatorModal);
          card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openCreatorModal(); });
        }
        return;
      }
      if (state.filters.savedOnly && state.savedIds.size === 0) {
        els.startupList.innerHTML = `<div class="empty-state">
          <div>Your saved shortlist is empty. Click the ★ icon on any organization card or detail drawer to save it in this browser.</div>
          <button type="button" id="emptyResetFiltersBtn" class="empty-reset-btn">Browse all organizations</button>
        </div>`;
        document.getElementById('emptyResetFiltersBtn')?.addEventListener('click', () => {
          els.clearFiltersBtn?.click();
        });
        return;
      }
      els.startupList.innerHTML = `<div class="empty-state">
        <div>No organizations match your current search or filters.</div>
        ${hasActiveFilters() ? `<button type="button" id="emptyResetFiltersBtn" class="empty-reset-btn">Clear all filters</button>` : ''}
      </div>`;
      document.getElementById('emptyResetFiltersBtn')?.addEventListener('click', () => {
        els.clearFiltersBtn?.click();
      });
      return;
    }

    // Sort biggest funded startups first!
    const sorted = [...filtered].sort((a, b) => getStageRank(b.stage) - getStageRank(a.stage) || a.name.localeCompare(b.name));

    els.startupList.innerHTML = sorted.map(s => {
      const stStyle = getStageStyle(s.stage);
      const rank = getStageRank(s.stage);
      const dotSize = Math.round(9 + rank * 2.1);
      const isStar = state.savedIds.has(s.id);
      return `
        <div class="list-card ${state.selectedId === s.id ? 'selected' : ''}" role="listitem" data-id="${s.id}">
          <span class="list-bubble-dot" style="width:${dotSize}px;height:${dotSize}px;background:${stStyle.color}"></span>
          <div class="list-body">
            <div class="list-title-row">
              <span class="list-name">${escapeHtml(s.name)}</span>
              <span class="stage-pill" style="background:${stStyle.soft};color:${stStyle.text};border:1px solid ${stStyle.color}33">${escapeHtml(stStyle.short)}</span>
            </div>
            <div class="list-meta">${escapeHtml(s.area || s.city)}</div>
            <div class="list-funding"><span class="list-entity-tag ${(s.entityType || 'startup')}">${(s.entityType || 'startup') === 'company' ? 'Company' : 'Startup'}</span> · ${escapeHtml(s.fundingTotal || s.stage)}${window.isFirmwareOrg?.(s) ? `<span class="list-fw-tag">FW</span>` : ''}${window.getIncubatorStatus?.(s) === 'only' ? `<span class="list-inc-tag">Incubator</span>` : window.getIncubatorStatus?.(s) === 'affiliated' ? `<span class="list-inc-tag aff">Inc.</span>` : ''}${(() => { const p = window.PROFITABILITY_MAP?.[s.id]; return p && window.formatPatCr ? `<span class="list-pat-tag ${p.patCr < 0 ? 'loss' : ''}">${p.fy} ${escapeHtml(window.formatPatCr(p.patCr))}</span>` : ''; })()}</div>
          </div>
          <button type="button" class="list-star ${isStar ? 'active' : ''}" data-star-id="${s.id}" title="${isStar ? 'Remove from saved' : 'Save to shortlist'}" aria-label="Toggle bookmark">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </button>
        </div>
      `;
    }).join('');
  }

  function renderBubbles(filtered) {
    if (!map || !bubbleLayer) return;
    bubbleLayer.clearLayers();

    const zoom = map.getZoom();
    // 3-tier zoom hierarchy:
    //   zoom <= 6:  State count badges ("65 Tamil Nadu", "22 Karnataka", "16 Telangana", "13 Kerala", "7 Andhra Pradesh")
    //   zoom 7–10:  District/City count badges ("40 Chennai", "22 Bengaluru", "16 Hyderabad", "9 Kochi", etc.)
    //   zoom >= 11: Individual funding-sized startup bubbles right on the satellite map!
    if (zoom <= 6 && filtered.length > 1) {
      renderGroupedCountBadges(filtered, 'state');
    } else if (zoom <= 10 && filtered.length > 1) {
      renderGroupedCountBadges(filtered, 'city');
    } else {
      renderExactLocationBubbles(filtered, zoom);
    }
  }

  function renderGroupedCountBadges(filtered, mode) {
    const groups = {};
    filtered.forEach(s => {
      const key = mode === 'state' ? (s.state || 'Tamil Nadu') : s.city;
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });

    const nodes = Object.entries(groups).map(([label, list]) => {
      const trueLat = list.reduce((sum, s) => sum + Number(s.lat), 0) / list.length;
      const trueLng = list.reduce((sum, s) => sum + Number(s.lng), 0) / list.length;
      const count = list.length;
      const isState = mode === 'state';
      const tierCls = isState
        ? `is-state ${count >= 25 ? 'is-major' : ''}`
        : (count >= 15 ? 'is-major' : count >= 4 ? 'is-medium' : '');
      const p = map.latLngToLayerPoint([trueLat, trueLng]);
      const charW = isState ? 7.6 : tierCls === 'is-major' ? 7.3 : 6.8;
      const countW = String(count).length * 8 + (isState ? 24 : tierCls === 'is-major' ? 22 : 18);
      const w = Math.max(72, Math.round(countW + label.length * charW + (isState ? 28 : tierCls === 'is-major' ? 24 : 20)));
      const h = isState ? 34 : tierCls === 'is-major' ? 32 : tierCls === 'is-medium' ? 29 : 27;
      return { label, list, count, tierCls, trueLat, trueLng, x: p.x, y: p.y, baseX: p.x, baseY: p.y, w, h };
    });

    // Separate overlapping pill badges in pixel space using rectangular AABB collisions
    const padX = mode === 'state' ? 10 : 8;
    const padY = mode === 'state' ? 8 : 6;
    const separateRects = () => {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const overlapX = (a.w + b.w) * 0.5 + padX - Math.abs(b.x - a.x);
          const overlapY = (a.h + b.h) * 0.5 + padY - Math.abs(b.y - a.y);
          if (overlapX > 0.1 && overlapY > 0.1) {
            moved = true;
            if (overlapY <= overlapX * 1.15) {
              const dir = b.y >= a.y ? 1 : -1;
              const shift = overlapY * 0.52;
              a.y -= dir * shift;
              b.y += dir * shift;
            } else {
              const dir = b.x >= a.x ? 1 : -1;
              const shift = overlapX * 0.52;
              a.x -= dir * shift;
              b.x += dir * shift;
            }
          }
        }
      }
      return moved;
    };

    for (let iter = 0; iter < 50; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].x += (nodes[i].baseX - nodes[i].x) * 0.12;
        nodes[i].y += (nodes[i].baseY - nodes[i].y) * 0.12;
      }
      separateRects();
    }
    for (let iter = 0; iter < 60; iter++) {
      if (!separateRects()) break;
    }

    nodes.forEach(({ label, list, count, tierCls, trueLat, trueLng, x, y }) => {
      const displayLatLng = map.layerPointToLatLng([x, y]);
      const icon = L.divIcon({
        className: 'bubble-wrap',
        iconSize: [0, 0],
        html: `
          <div class="district-badge ${tierCls}" data-group="${escapeHtml(label)}">
            <span class="db-count">${count}</span>
            <span class="db-name">${escapeHtml(label)}</span>
          </div>
        `,
      });

      const marker = L.marker(displayLatLng, {
        icon,
        zIndexOffset: 200 + count * 10,
      }).addTo(bubbleLayer);

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (mode === 'state') {
          state.filters.stateName = label;
          state.filters.city = 'all';
          const stMeta = STATES.find(st => st.id === label);
          renderAll();
          if (stMeta) map.flyTo([stMeta.lat, stMeta.lng], stMeta.zoom, { duration: 0.85 });
          else map.flyTo([trueLat, trueLng], 8, { duration: 0.85 });
        } else if (count === 1) {
          selectStartup(list[0].id, true);
        } else {
          map.flyTo([trueLat, trueLng], 12, { duration: 0.85 });
        }
      });

      marker.on('mouseover', (e) => {
        const secCounts = {};
        list.forEach(s => { secCounts[s.sector] = (secCounts[s.sector] || 0) + 1; });
        const top = Object.entries(secCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)
          .map(([id, c]) => `${sectorMap[id]?.short || id} (${c})`).join(', ');
        const hint = mode === 'state'
          ? 'Click to zoom in &amp; see districts / hubs'
          : (count === 1 ? 'Click to open profile' : 'Click to zoom in &amp; view all bubbles');
        els.floatTooltip.innerHTML = `
          <div class="tt-title">${escapeHtml(label)} · ${count} ${count === 1 ? 'startup' : 'startups'}</div>
          <div class="tt-stage">${escapeHtml(top)}</div>
          <div class="tt-sub">${hint}</div>
        `;
        els.floatTooltip.classList.remove('hidden');
        moveTooltip(e.originalEvent);
      });
      marker.on('mousemove', (e) => moveTooltip(e.originalEvent));
      marker.on('mouseout', hideTooltip);
    });
  }

  function separateNodes(nodes, gap) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r + gap;
        if (dist < minDist - 0.05) {
          moved = true;
          if (dist < 0.01) {
            const ang = (i * 7 + j * 13 + 1) * 2.39996;
            dx = Math.cos(ang); dy = Math.sin(ang); dist = 1;
          }
          const push = (minDist - dist) * 0.52;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
        }
      }
    }
    return moved;
  }

  function renderExactLocationBubbles(filtered, zoom) {
    // Scale bubbles harmoniously with zoom so Tamil Nadu reads cleanly on satellite imagery
    const scale = zoom <= 7 ? 0.55 : zoom <= 8 ? 0.65 : zoom <= 10 ? 0.78 : zoom <= 12 ? 0.88 : zoom <= 14 ? 0.96 : 1.05;
    const gap = zoom <= 8 ? 3 : 5;

    const pxNodes = [...filtered]
      .sort((a, b) => getBubbleSize(b.stage) - getBubbleSize(a.stage))
      .map(s => {
        const baseSize = getBubbleSize(s.stage);
        const size = Math.max(12, Math.round(baseSize * scale));
        const p = map.latLngToLayerPoint([s.lat, s.lng]);
        return { s, size, r: size / 2 + 1.5, x: p.x, y: p.y, baseX: p.x, baseY: p.y };
      });

    // Pull gently toward true coordinate first, then run strict non-overlap separation LAST
    for (let iter = 0; iter < 55; iter++) {
      for (let i = 0; i < pxNodes.length; i++) {
        pxNodes[i].x += (pxNodes[i].baseX - pxNodes[i].x) * 0.1;
        pxNodes[i].y += (pxNodes[i].baseY - pxNodes[i].y) * 0.1;
      }
      separateNodes(pxNodes, gap);
    }
    for (let iter = 0; iter < 50; iter++) {
      if (!separateNodes(pxNodes, gap)) break;
    }

    pxNodes.forEach(pt => {
      const s = pt.s;
      const stStyle = getStageStyle(s.stage);
      const disp = Math.hypot(pt.x - pt.baseX, pt.y - pt.baseY);
      const latLng = map.layerPointToLatLng([pt.x, pt.y]);

      // Subtle hair-thin anchor line only when zoomed in and slightly nudged from exact campus pin
      if (zoom >= 11 && disp > 12) {
        L.polyline([[s.lat, s.lng], latLng], {
          color: '#ffffff',
          weight: 1.0,
          opacity: 0.38,
          dashArray: '2 4',
          interactive: false,
        }).addTo(bubbleLayer);
      }

      const isSelected = state.selectedId === s.id;
      const isHovered = state.hoveredId === s.id;
      const showInitials = pt.size >= 22;
      // Show labels cleanly: always on hover/select, or only at very deep street zoom (>=16),
      // avoiding messy overlapping label stacks around dense IITMRP / KCT Tech Park hubs!
      const showLabel = isSelected || isHovered || zoom >= 16 || (zoom >= 12 && pt.size >= 54);
      const fontSize = Math.max(8, Math.round(pt.size * 0.31));

      const classes = [
        'sat-bubble',
        s.exactLocation === false ? 'is-city-approx' : '',
        s.hiringVerified ? 'hiring-verified' : '',
        isSelected ? 'is-selected' : '',
        isHovered ? 'is-hovered' : '',
      ].filter(Boolean).join(' ');

      const icon = L.divIcon({
        className: 'bubble-wrap',
        iconSize: [pt.size, pt.size],
        iconAnchor: [pt.size / 2, pt.size / 2],
        html: `
          <div class="${classes}" data-id="${s.id}"
            style="width:${pt.size}px;height:${pt.size}px;background:${stStyle.color};font-size:${fontSize}px;">
            ${showInitials ? `<span class="b-text">${escapeHtml(getInitials(s.name))}</span>` : ''}
            ${showLabel ? `<span class="sat-bubble-label">${escapeHtml(s.name)}</span>` : ''}
          </div>
        `,
      });

      const zIdx = isSelected ? 2000 : isHovered ? 1900 : (1000 - pt.size * 4);
      const marker = L.marker(latLng, { icon, zIndexOffset: zIdx }).addTo(bubbleLayer);

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        selectStartup(s.id, false);
      });
      marker.on('mouseover', (e) => {
        state.hoveredId = s.id;
        showTooltip(e.originalEvent, s);
        highlightBubble(s.id);
      });
      marker.on('mousemove', moveTooltip);
      marker.on('mouseout', () => {
        state.hoveredId = null;
        hideTooltip();
        highlightBubble(null);
      });
    });
  }

  function highlightBubble(id) {
    document.querySelectorAll('.sat-bubble, .inner-bubble').forEach(el => {
      el.classList.toggle('is-hovered', Boolean(id) && el.dataset.id === id);
    });
  }

  function showTooltip(e, s) {
    const sec = sectorMap[s.sector] || SECTORS[0];
    els.floatTooltip.innerHTML = `
      <div class="tt-title">${escapeHtml(s.name)}</div>
      <div class="tt-stage">${escapeHtml(sec.label)} · ${escapeHtml(s.stage)} · ${escapeHtml(s.fundingTotal || '')}</div>
      ${s.product ? `<div class="tt-sub"><strong style="color:#fff">Product:</strong> ${escapeHtml(s.product)}</div>` : ''}
      ${s.newTech ? `<div class="tt-sub"><strong style="color:#93c5fd">Tech:</strong> ${escapeHtml(s.newTech)}</div>` : ''}
      ${s.clients ? `<div class="tt-sub"><strong style="color:#fff">Clients:</strong> ${escapeHtml(s.clients)}</div>` : ''}
      <div class="tt-sub" style="opacity:0.75;margin-top:4px">${escapeHtml(s.area || s.city)}${s.hiringVerified ? ' · ✓ Verified careers' : ''}</div>
    `;
    els.floatTooltip.classList.remove('hidden');
    moveTooltip(e);
  }

  function moveTooltip(e) {
    if (!e || els.floatTooltip.classList.contains('hidden')) return;
    els.floatTooltip.style.left = `${Math.min(window.innerWidth - 280, e.clientX + 14)}px`;
    els.floatTooltip.style.top = `${Math.min(window.innerHeight - 100, e.clientY + 14)}px`;
  }

  function hideTooltip() {
    els.floatTooltip.classList.add('hidden');
  }

  /* ========================================================================
     Detail Drawer + Anti-Fraud Hiring Verification Shield
     ======================================================================== */
  function selectStartup(id, fly = true) {
    const s = state.startups.find(i => i.id === id);
    if (!s) return;
    state.selectedId = id;
    hideTooltip();

    if (fly && map) {
      map.flyTo([s.lat, s.lng], Math.max(map.getZoom(), 14), { duration: 0.75 });
    }

    renderDetailDrawer(s);
    els.detailDrawer.classList.remove('hidden');
    updateSavedUi();
    renderStartupList(getFilteredStartups());
    renderBubbles(getFilteredStartups());
  }

  function closeDrawer() {
    state.selectedId = null;
    els.detailDrawer.classList.add('hidden');
    renderStartupList(getFilteredStartups());
    renderBubbles(getFilteredStartups());
  }

  function renderDetailDrawer(s) {
    const sec = sectorMap[s.sector] || SECTORS[0];
    const stStyle = getStageStyle(s.stage);
    const sz = Math.min(54, Math.max(30, getBubbleSize(s.stage)));
    const domain = s.officialDomain || extractDomain(s.website);
    const gmapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(s.lat + ',' + s.lng)}`;
    const portalRaw = /^https?:\/\//i.test(String(s.careers || '')) ? s.careers : s.website;
    const safePortal = sanitizeLink(portalRaw);
    const emailRec = window.VERIFIED_EMAIL_MAP?.[s.id];
    const contactRec = window.CONTACTS_MAP?.[s.id];
    const emailMatch = `${contactRec?.companyEmail || ''} ${s.applyEmail || ''} ${emailRec?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const applyEmail = contactRec?.companyEmail || s.applyEmail || emailRec?.email || (emailMatch ? emailMatch[0] : '');
    const emailKind = contactRec?.companyEmailKind || s.applyEmailKind || emailRec?.kind || (applyEmail ? 'Email' : '');
    const ceoName = s.ceo || contactRec?.ceo || '';
    const ceoEmail = s.ceoEmail || contactRec?.ceoEmail || '';
    const liveData = window.LIVE_ROLES_MAP?.[s.id] || null;
    const liveBoardSafe = liveData?.boardUrl ? sanitizeLink(liveData.boardUrl) : safePortal;
    const storedResume = window.ResumeApply?.getStoredResume?.() || null;
    const quickFit = storedResume ? window.ResumeApply.evaluateFit(storedResume, s, null) : null;
    const invRec = window.INVESTORS_MAP?.[s.id];
    const investorsRaw = s.investors || invRec?.investors || '';
    const angelsRaw = s.angels || invRec?.angels || '';
    const investorChips = investorsRaw
      ? investorsRaw.split(/\s*[·,]\s*/).map(t => t.trim()).filter(Boolean)
      : [];

    els.drawerBadgeRow.innerHTML = `
      <span class="badge ${(s.entityType || 'startup') === 'company' ? 'entity-pill-company' : 'entity-pill-startup'}">${(s.entityType || 'startup') === 'company' ? 'Deep-Tech Company' : 'Deep-Tech Startup'}</span>
      <span class="badge" style="background:${sec.soft};color:${sec.color}">${escapeHtml(sec.label)}</span>
      <span class="badge" style="background:${stStyle.soft};color:${stStyle.text};border:1px solid ${stStyle.color}44">${escapeHtml(stStyle.short)}</span>
      ${liveData ? `<span class="badge" style="background:#dbeafe;color:#1e40af">${liveData.roles.length} Live Roles</span>` : (s.hiringVerified ? `<span class="badge" style="background:#dcfce7;color:#166534">✓ Careers Verified</span>` : '')}
    `;

    els.drawerContent.innerHTML = `
      <div class="drawer-hero">
        <div class="drawer-bubble-preview" style="width:${sz}px;height:${sz}px;background:${stStyle.color};font-size:${Math.round(sz * 0.34)}px;">
          ${escapeHtml(getInitials(s.name))}
        </div>
        <div>
          <h3 class="drawer-title">${escapeHtml(s.name)}</h3>
          <div class="drawer-location">${escapeHtml(s.area || s.city)}</div>
        </div>
      </div>

      <div class="funding-banner" style="background:${stStyle.soft};border-color:${stStyle.color}55">
        <span class="fb-stage" style="color:${stStyle.text}">${escapeHtml(s.stage)}</span>
        <span class="fb-amt" style="color:${stStyle.text}">${escapeHtml(s.fundingTotal || s.stage)}</span>
      </div>
      ${s.fundingDetails ? `
      <div class="funding-details-card">
        <div class="fd-grid">
          ${s.fundingDetails.round ? `<div><span class="fd-lbl">Round</span><span class="fd-val">${escapeHtml(s.fundingDetails.round)}</span></div>` : ''}
          ${s.fundingDetails.amountRaised ? `<div><span class="fd-lbl">Raised</span><span class="fd-val">${escapeHtml(s.fundingDetails.amountRaised)}${s.fundingDetails.year ? ` (${escapeHtml(s.fundingDetails.year)})` : ''}</span></div>` : ''}
          ${s.fundingDetails.equity ? `<div><span class="fd-lbl">Equity</span><span class="fd-val">${escapeHtml(s.fundingDetails.equity)}</span></div>` : ''}
          ${s.fundingDetails.debt ? `<div><span class="fd-lbl">Debt</span><span class="fd-val">${escapeHtml(s.fundingDetails.debt)}</span></div>` : ''}
          ${s.fundingDetails.cumulative ? `<div><span class="fd-lbl">Cumulative</span><span class="fd-val">${escapeHtml(s.fundingDetails.cumulative)}</span></div>` : ''}
          ${s.fundingDetails.valuation ? `<div><span class="fd-lbl">Valuation (sep.)</span><span class="fd-val">${escapeHtml(s.fundingDetails.valuation)}</span></div>` : ''}
        </div>
        ${s.fundingDetails.note ? `<p class="fd-note">${escapeHtml(s.fundingDetails.note)}</p>` : ''}
        ${s.fundingDetails.sourceUrl ? `<a class="fd-src" href="${sanitizeLink(s.fundingDetails.sourceUrl)}" target="_blank" rel="noopener noreferrer">Funding source ↗</a>` : ''}
      </div>` : ''}
      ${s.registeredAddressNote ? `<div class="loc-note">${escapeHtml(s.registeredAddressNote)}</div>` : ''}
      ${(() => {
        const pf = window.PROFITABILITY_MAP?.[s.id];
        if (!pf) return '';
        const isLoss = pf.status === 'loss' || pf.patCr < 0;
        return `<div class="profit-card ${isLoss ? 'is-loss' : 'is-profit'}">
          <div class="pf-row">
            <span class="pf-lbl">${escapeHtml(pf.fy)} ${isLoss ? 'Disclosed Net Loss' : 'Disclosed Net Profit (PAT)'}</span>
            <span class="pf-val">${escapeHtml(window.formatPatCr ? window.formatPatCr(pf.patCr) : `₹${pf.patCr} Cr`)}</span>
          </div>
          <div class="pf-src">${pf.scope ? `${escapeHtml(pf.scope)} · ` : ''}${escapeHtml(pf.source)}</div>
        </div>`;
      })()}

      ${(investorChips.length || angelsRaw) ? `
      <div class="investors-card">
        <div class="inv-head">
          <span class="inv-title">VCs, Investors &amp; Backers</span>
        </div>
        ${investorChips.length ? `<div class="inv-chip-row">${investorChips.map(c => `<span class="inv-chip">${escapeHtml(c)}</span>`).join('')}</div>` : ''}
        ${angelsRaw ? `
        <div class="inv-angels-box">
          <span class="inv-angels-label">People / Notable Angels Who Funded</span>
          <span class="inv-angels-val">${escapeHtml(angelsRaw)}</span>
        </div>` : ''}
      </div>` : ''}

      ${s.exactLocation === false ? `<div class="loc-note">City verified; exact street address not publicly confirmed. You can refine this pin via <strong>Edit Pin</strong>.</div>` : ''}

      <p class="drawer-tagline">${escapeHtml(s.tagline)}</p>

      <div class="quick-apply-card">
        <div class="qa-head">
          <span class="qa-title">Resume-Aware Quick Apply</span>
          ${applyEmail ? `<span class="badge" style="background:#dcfce7;color:#166534;font-size:9.5px">${escapeHtml(emailKind)} Verified</span>` : ''}
        </div>
        <div class="qa-resume-bar">
          ${storedResume ? `
            <span>Resume: <strong>${escapeHtml(storedResume.name || storedResume.fileName)}</strong></span>
            <span class="fit-mini-pill ${quickFit.tier}">${quickFit.score}% · ${quickFit.tier === 'strong' ? 'Good Fit' : quickFit.tier === 'moderate' ? 'Moderate' : 'Stretch'}</span>
          ` : `
            <span>Upload resume to check fit &amp; tailor email</span>
            <button type="button" id="qaUploadResumeBtn" class="qa-resume-btn">Add Resume</button>
          `}
        </div>
        ${applyEmail ? `
          <div class="qa-email-row">
            <span class="qa-email-text">${escapeHtml(applyEmail)}</span>
            <button type="button" id="copyEmailBtn" class="qa-copy-mini">Copy</button>
          </div>
        ` : ''}
        <div class="qa-btn-row">
          ${safePortal !== '#' ? `<button type="button" id="qaPortalBtn" class="btn-primary">Official Portal ↗</button>` : ''}
          <button type="button" id="qaEmailBtn" class="qa-btn-email ${applyEmail ? '' : 'is-draft'}">${applyEmail ? 'Tailor &amp; Send ✉' : 'Draft Email ✉'}</button>
        </div>
        ${(ceoName || ceoEmail) ? `
        <div class="qa-ceo-box">
          <div class="qa-ceo-head">
            <span class="qa-ceo-label">CEO / Founder</span>
            ${ceoName ? `<span class="qa-ceo-name">${escapeHtml(ceoName)}</span>` : ''}
          </div>
          ${ceoEmail ? `
            <div class="qa-email-row">
              <span class="qa-email-text">${escapeHtml(ceoEmail)}</span>
              <button type="button" id="copyCeoEmailBtn" class="qa-copy-mini">Copy</button>
            </div>
            <button type="button" id="qaCeoBtn" class="qa-btn-ceo">Tailor &amp; Email CEO Directly ✉</button>
          ` : `<p class="qa-ceo-muted">Direct CEO email is not publicly published — reach out via the Official Portal or HR/company email above.</p>`}
        </div>` : ''}
        <p class="qa-note">Asks for your resume locally in-browser, checks if this role is a good fit, and alters the email/cover note for you.</p>
      </div>

      <div class="live-roles-card">
        <div class="lr-head">
          <span class="lr-title-wrap"><span class="lr-dot"></span><span class="lr-title">${liveData ? 'Verified Live Hiring Roles' : 'Live Hiring Board'}</span></span>
          ${liveBoardSafe !== '#' ? `<a class="lr-board-link" href="${liveBoardSafe}" target="_blank" rel="noopener noreferrer">Verify on Board ↗</a>` : ''}
        </div>
        ${liveData ? `
          <div class="lr-meta-line">${escapeHtml(liveData.source)} · Verified snapshot: ${escapeHtml(window.LIVE_ROLES_UPDATED || '2026-12-28')} (confirm live status on board)</div>
          ${liveData.note ? `<div class="lr-note">${escapeHtml(liveData.note)}</div>` : ''}
          <div class="lr-list">
            ${liveData.roles.map((r, idx) => `
              <div class="lr-item">
                <div class="lr-info">
                  <div class="lr-role-title">${escapeHtml(r.title)}</div>
                  <div class="lr-role-sub">
                    <span>${escapeHtml(r.location || s.city)}</span>
                    ${r.exp ? `<span>· ${escapeHtml(r.exp)}</span>` : ''}
                    ${r.dept ? `<span class="lr-dept-chip">${escapeHtml(r.dept)}</span>` : ''}
                  </div>
                </div>
                <button type="button" class="lr-apply-btn" data-live-role-idx="${idx}">Check Fit &amp; Apply</button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="lr-empty">
            Specific open job titles for ${escapeHtml(s.name)} have not been snapshotted yet — we only list verified real openings (zero guessed roles).
            Use <strong>Verify on Board ↗</strong> above to view live postings, or check your resume fit against their hiring domains below.
          </div>
        `}
      </div>

      ${s.newTech ? `
      <div class="new-tech-card">
        <span class="nt-label">⚡ New / Core Technology</span>
        <span class="nt-val">${escapeHtml(s.newTech)}</span>
      </div>` : ''}

      <div class="product-client-card">
        <div class="pc-row">
          <span class="pc-label">Sector</span>
          <span class="pc-val" style="color:${sec.color};font-weight:700">${escapeHtml(sec.label)}</span>
        </div>
        <div class="pc-row">
          <span class="pc-label">Flagship Product</span>
          <span class="pc-val">${escapeHtml(s.product || s.tagline)}</span>
        </div>
        <div class="pc-row">
          <span class="pc-label">Clients / Deployments</span>
          <span class="pc-val">${escapeHtml(s.clients || 'Public client list not disclosed')}</span>
        </div>
      </div>

      ${(() => {
        const matchProjs = window.ProjectsLab?.getMatchingProjects?.(s) || [];
        if (!matchProjs.length) return '';
        return `
        <div class="proj-mini-card">
          <div class="pm-head">
            <span class="pm-title">Build a Project to Get Hired Here</span>
            <button type="button" id="pmViewAllBtn" class="pm-all-btn">All ${escapeHtml(sec.short)} Guides →</button>
          </div>
          ${matchProjs.map(p => `
            <button type="button" class="pm-item" data-pm-proj="${p.id}">
              <span class="pm-item-title">${escapeHtml(p.title)}</span>
              <span class="pm-item-sub">${escapeHtml(p.difficulty)} · ${escapeHtml(p.duration)} · ${escapeHtml(p.estCost)}</span>
            </button>
          `).join('')}
        </div>`;
      })()}

      <div class="drawer-section">
        <h4>Current Hiring &amp; People They Hire</h4>
        <div class="hiring-clean-card">
          <div class="hc-status ${s.hiringVerified ? 'active' : ''}">
            <span class="hc-dot"></span>
            <span>${s.hiringVerified ? 'Official careers portal / HR email live' : 'Check official website for open roles'}</span>
          </div>
          ${s.hiringChannel ? `<div class="hc-channel">${escapeHtml(s.hiringChannel)}</div>` : ''}
          ${s.roles ? `
            <div class="hc-block">
              <span class="pc-label">Roles / People They Hire</span>
              <div class="role-row">${s.roles.split(/[,;/]+/).map(r => r.trim()).filter(Boolean).map(r => `<span class="role-pill">${escapeHtml(r)}</span>`).join('')}</div>
            </div>
          ` : ''}
        </div>
      </div>

      ${(s.skills && s.skills.length) ? `
      <div class="drawer-section">
        <h4>Technical Domains &amp; Skills</h4>
        <div class="tag-row">${s.skills.map(k => `<span class="tag-pill">${escapeHtml(k)}</span>`).join('')}</div>
      </div>` : ''}

      <div class="drawer-section">
        <h4>Verification Source</h4>
        <div class="info-line"><span>Evidence</span><strong>${escapeHtml(s.source || 'User submitted')}</strong></div>
        <div class="info-line"><span>Coordinates</span><strong style="font-family:var(--mono);font-size:11px">${Number(s.lat).toFixed(4)}, ${Number(s.lng).toFixed(4)}</strong></div>
      </div>

      <div class="drawer-actions">
        ${safePortal !== '#' ? `<a class="btn-secondary" href="${safePortal}" target="_blank" rel="noopener noreferrer">Official Careers ↗</a>` : ''}
        <a class="btn-secondary" href="${gmapsUrl}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
        <button type="button" id="editBtn" class="btn-secondary">Edit Pin</button>
      </div>
    `;

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn && applyEmail) {
      copyEmailBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(applyEmail).then(
          () => showToast(`Copied ${applyEmail}`),
          () => showToast(applyEmail)
        );
      });
    }
    const copyCeoEmailBtn = document.getElementById('copyCeoEmailBtn');
    if (copyCeoEmailBtn && ceoEmail) {
      copyCeoEmailBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(ceoEmail).then(
          () => showToast(`Copied ${ceoEmail}`),
          () => showToast(ceoEmail)
        );
      });
    }
    const qaUploadResumeBtn = document.getElementById('qaUploadResumeBtn');
    if (qaUploadResumeBtn) qaUploadResumeBtn.addEventListener('click', () => openApplyModal(s, applyEmail ? 'email' : 'portal', null));
    const qaPortalBtn = document.getElementById('qaPortalBtn');
    if (qaPortalBtn) qaPortalBtn.addEventListener('click', () => openApplyModal(s, 'portal', null));
    const qaEmailBtn = document.getElementById('qaEmailBtn');
    if (qaEmailBtn) qaEmailBtn.addEventListener('click', () => openApplyModal(s, 'email', null));
    const qaCeoBtn = document.getElementById('qaCeoBtn');
    if (qaCeoBtn) qaCeoBtn.addEventListener('click', () => openApplyModal(s, 'ceo', null));

    els.drawerContent.querySelectorAll('[data-live-role-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const role = liveData?.roles?.[Number(btn.dataset.liveRoleIdx)] || null;
        openApplyModal(s, applyEmail ? 'email' : 'portal', role);
      });
    });

    const pmViewAllBtn = document.getElementById('pmViewAllBtn');
    if (pmViewAllBtn) pmViewAllBtn.addEventListener('click', () => openProjectsHub(s.sector, null));
    els.drawerContent.querySelectorAll('[data-pm-proj]').forEach(btn => {
      btn.addEventListener('click', () => openProjectsHub(s.sector, btn.dataset.pmProj));
    });

    const editBtn = document.getElementById('editBtn');
    if (editBtn) editBtn.addEventListener('click', () => openModal(s));
  }

  /* ========================================================================
     Resume-Aware Apply, Fit Check & Tailored Mail Modal
     ======================================================================== */
  const applyCtx = {
    startup: null,
    mode: 'email', // 'email' | 'ceo' | 'portal'
    targetRole: null,
    showReplace: false,
    error: '',
    customSubject: null,
    customBody: null,
  };

  function openApplyModal(startup, mode = 'email', targetRole = null) {
    applyCtx.startup = startup;
    applyCtx.mode = mode;
    applyCtx.targetRole = targetRole;
    applyCtx.showReplace = false;
    applyCtx.error = '';
    applyCtx.customSubject = null;
    applyCtx.customBody = null;
    renderApplyModal();
    if (els.applyBackdrop) els.applyBackdrop.classList.remove('hidden');
  }

  function closeApplyModal() {
    if (els.applyBackdrop) els.applyBackdrop.classList.add('hidden');
    if (state.selectedId) {
      const s = state.startups.find(i => i.id === state.selectedId);
      if (s) renderDetailDrawer(s);
    }
  }

  function renderApplyModal() {
    const s = applyCtx.startup;
    if (!s || !els.applyModalBody || !window.ResumeApply) return;

    const contactRec = window.CONTACTS_MAP?.[s.id];
    const emailRec = window.VERIFIED_EMAIL_MAP?.[s.id];
    const emailMatch = `${contactRec?.companyEmail || ''} ${s.applyEmail || ''} ${emailRec?.email || ''} ${s.careers || ''} ${s.hiringChannel || ''}`.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const applyEmail = contactRec?.companyEmail || s.applyEmail || emailRec?.email || (emailMatch ? emailMatch[0] : '');
    const ceoName = s.ceo || contactRec?.ceo || '';
    const ceoEmail = s.ceoEmail || contactRec?.ceoEmail || '';
    const liveData = window.LIVE_ROLES_MAP?.[s.id] || null;
    const portalRaw = liveData?.boardUrl || (/^https?:\/\//i.test(String(s.careers || '')) ? s.careers : s.website);
    const safePortal = sanitizeLink(portalRaw);

    const roleLabel = applyCtx.targetRole?.title
      || (s.roles || 'Engineering Role').split(/[,;/]+/)[0].trim()
      || 'Engineering Role';

    els.applyModalTitle.textContent = `${s.name} — Fit Check & Apply`;
    els.applyModalSub.textContent = `Target role: ${roleLabel}${applyCtx.targetRole?.location ? ` · ${applyCtx.targetRole.location}` : ''}`;

    const resume = window.ResumeApply.getStoredResume();
    const showUploader = !resume || applyCtx.showReplace;
    const fit = resume ? window.ResumeApply.evaluateFit(resume, s, applyCtx.targetRole) : null;

    const recipientType = applyCtx.mode === 'ceo' && ceoEmail ? 'ceo' : 'company';
    const tailored = window.ResumeApply.buildTailoredEmail({
      resume,
      startup: s,
      targetRole: applyCtx.targetRole,
      fit,
      recipientType,
      ceoName,
      applyEmail,
      ceoEmail,
    });

    const subjectVal = applyCtx.customSubject !== null ? applyCtx.customSubject : tailored.subject;
    const bodyVal = applyCtx.customBody !== null ? applyCtx.customBody : tailored.body;
    const liveMailto = `mailto:${tailored.toEmail}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(bodyVal)}`;

    els.applyModalBody.innerHTML = `
      <div class="apply-step-box">
        <div class="apply-step-head">
          <span class="apply-step-label">1. Your Resume</span>
          <span class="privacy-pill">Stays in your browser · Never uploaded</span>
        </div>

        ${applyCtx.error ? `<div class="resume-error">${escapeHtml(applyCtx.error)}</div>` : ''}

        ${resume && !showUploader ? `
          <div class="resume-loaded-card">
            <div class="rlc-top">
              <div>
                <div class="rlc-name">${escapeHtml(resume.name || resume.fileName)}</div>
                <div class="rlc-meta">${escapeHtml(resume.fileName)}${resume.expLabel ? ` · ${escapeHtml(resume.expLabel)}` : ''}${resume.education ? ` · ${escapeHtml(resume.education)}` : ''} · ${(resume.skills || []).length} skills detected</div>
              </div>
              <div class="rlc-actions">
                <button type="button" id="amReplaceBtn" class="rlc-btn">Replace</button>
                <button type="button" id="amClearBtn" class="rlc-btn danger">Clear</button>
              </div>
            </div>
            ${(resume.skills || []).length ? `<div class="fit-chip-row">${resume.skills.slice(0, 12).map(sk => `<span class="tag-pill">${escapeHtml(sk)}</span>`).join('')}</div>` : ''}
          </div>
        ` : `
          <div id="amDropzone" class="resume-dropzone">
            <input type="file" id="amFileInput" accept=".pdf,.docx,.txt,.md,application/pdf,text/plain" />
            <div class="rdz-title">Drop or click to upload your Resume (PDF, DOCX, TXT)</div>
            <div class="rdz-sub">Parsed instantly on your device — auto-scores role fit &amp; rewrites your email</div>
          </div>
          <textarea id="amPasteInput" class="resume-paste-area" placeholder="…or paste your resume text / LinkedIn summary here"></textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" id="amParsePasteBtn" class="btn-secondary" style="height:32px;font-size:11.4px">Analyze Pasted Resume</button>
            ${resume ? `<button type="button" id="amCancelReplaceBtn" class="btn-ghost" style="height:32px;font-size:11.4px">Keep Current Resume</button>` : ''}
          </div>
        `}
      </div>

      ${fit ? `
      <div class="fit-banner ${fit.tier}">
        <div class="fit-top">
          <div class="fit-score-badge">
            <span class="fit-score-num">${fit.score}%</span>
            <span class="fit-score-sub">Match</span>
          </div>
          <div>
            <div class="fit-verdict">${escapeHtml(fit.label)}</div>
            <div class="fit-summary">${escapeHtml(fit.summary)}</div>
          </div>
        </div>
        <div class="fit-rec">${escapeHtml(fit.recommendation)}</div>
        ${fit.matched.length ? `
          <div class="fit-chips-block">
            <span class="fit-chips-label">Matched on your resume</span>
            <div class="fit-chip-row">${fit.matched.map(m => `<span class="skill-chip-match">✓ ${escapeHtml(m)}</span>`).join('')}</div>
          </div>
        ` : ''}
        ${fit.gaps.length ? `
          <div class="fit-chips-block">
            <span class="fit-chips-label">Missing / not highlighted yet</span>
            <div class="fit-chip-row">${fit.gaps.map(g => `<span class="skill-chip-gap">+ ${escapeHtml(g)}</span>`).join('')}</div>
          </div>
        ` : ''}
      </div>` : ''}

      <div class="apply-step-box">
        <div class="apply-step-head">
          <span class="apply-step-label">${fit ? '3' : '2'}. Tailored ${applyCtx.mode === 'portal' ? 'Cover Note & Portal' : 'Email Message'}</span>
          <button type="button" id="amResetMsgBtn" class="rlc-btn">Reset Text</button>
        </div>

        <div class="apply-recipient-tabs">
          <button type="button" class="apply-tab ${applyCtx.mode === 'email' ? 'active' : ''}" data-am-mode="email">${applyEmail ? `Company (${escapeHtml(applyEmail)})` : 'Draft Email'}</button>
          ${ceoEmail ? `<button type="button" class="apply-tab ${applyCtx.mode === 'ceo' ? 'active' : ''}" data-am-mode="ceo">CEO Direct (${escapeHtml(ceoEmail)})</button>` : ''}
          ${safePortal !== '#' ? `<button type="button" class="apply-tab ${applyCtx.mode === 'portal' ? 'active' : ''}" data-am-mode="portal">Official Portal ↗</button>` : ''}
        </div>

        ${applyCtx.mode !== 'portal' ? `
          <label class="field">
            <span>Subject</span>
            <input id="amSubject" class="apply-input" type="text" value="${escapeHtml(subjectVal)}" />
          </label>
        ` : `<p class="apply-portal-note">Paste this tailored note into the portal&rsquo;s cover-letter / message field when applying.</p>`}

        <label class="field">
          <span>${applyCtx.mode === 'portal' ? 'Tailored Cover Note' : 'Tailored Email Body (editable)'}</span>
          <textarea id="amBody" class="apply-email-editor">${escapeHtml(bodyVal)}</textarea>
        </label>

        ${applyCtx.mode !== 'portal' ? `
          <div class="attach-warn">
            <strong>Reminder:</strong> Browser email links cannot auto-attach local files for security. After your mail app opens, attach <strong>${escapeHtml(resume?.fileName || 'your resume PDF')}</strong> and hit Send.
          </div>
        ` : ''}

        <div class="apply-cta-row">
          ${applyCtx.mode === 'portal' ? `
            <button type="button" id="amCopyOpenPortalBtn" class="btn-primary">Copy Note &amp; Open Portal ↗</button>
            <a class="btn-secondary" href="${safePortal}" target="_blank" rel="noopener noreferrer">Open Portal Only ↗</a>
          ` : `
            <a id="amSendMailLink" class="qa-btn-email" href="${escapeHtml(liveMailto)}">${tailored.toEmail ? 'Open Tailored Mail ✉' : 'Open Mail Draft ✉'}</a>
            <button type="button" id="amCopyMailBtn" class="btn-secondary">Copy Tailored Email</button>
          `}
        </div>
      </div>
    `;

    // Bind interactive controls inside the modal
    const fileInput = document.getElementById('amFileInput');
    if (fileInput) {
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        applyCtx.error = '';
        showToast('Reading resume locally...');
        try {
          const parsed = await window.ResumeApply.parseResumeFile(file);
          window.ResumeApply.saveResume(parsed);
          applyCtx.showReplace = false;
          applyCtx.customSubject = null;
          applyCtx.customBody = null;
          showToast(`Resume loaded — ${parsed.skills.length} skills detected!`);
          renderApplyModal();
        } catch (err) {
          applyCtx.error = err?.message || 'Could not parse resume file.';
          renderApplyModal();
        }
      });
    }

    const dropzone = document.getElementById('amDropzone');
    if (dropzone) {
      ['dragenter', 'dragover'].forEach(ev => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add('is-drag'); }));
      ['dragleave', 'drop'].forEach(ev => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove('is-drag'); }));
      dropzone.addEventListener('drop', async (e) => {
        const file = e.dataTransfer?.files?.[0];
        if (!file) return;
        applyCtx.error = '';
        try {
          const parsed = await window.ResumeApply.parseResumeFile(file);
          window.ResumeApply.saveResume(parsed);
          applyCtx.showReplace = false;
          applyCtx.customSubject = null;
          applyCtx.customBody = null;
          showToast(`Resume loaded — ${parsed.skills.length} skills detected!`);
          renderApplyModal();
        } catch (err) {
          applyCtx.error = err?.message || 'Could not parse resume file.';
          renderApplyModal();
        }
      });
    }

    const parsePasteBtn = document.getElementById('amParsePasteBtn');
    if (parsePasteBtn) {
      parsePasteBtn.addEventListener('click', () => {
        const txt = document.getElementById('amPasteInput')?.value?.trim() || '';
        if (txt.length < 25) {
          applyCtx.error = 'Please paste a bit more resume text (at least a few lines of skills/experience).';
          renderApplyModal();
          return;
        }
        const parsed = window.ResumeApply.extractResumeProfile(txt, 'Pasted Resume');
        window.ResumeApply.saveResume(parsed);
        applyCtx.showReplace = false;
        applyCtx.error = '';
        applyCtx.customSubject = null;
        applyCtx.customBody = null;
        showToast(`Resume analyzed — ${parsed.skills.length} skills detected!`);
        renderApplyModal();
      });
    }

    document.getElementById('amReplaceBtn')?.addEventListener('click', () => { applyCtx.showReplace = true; renderApplyModal(); });
    document.getElementById('amCancelReplaceBtn')?.addEventListener('click', () => { applyCtx.showReplace = false; applyCtx.error = ''; renderApplyModal(); });
    document.getElementById('amClearBtn')?.addEventListener('click', () => {
      window.ResumeApply.clearResume();
      applyCtx.customSubject = null;
      applyCtx.customBody = null;
      showToast('Resume removed from browser');
      renderApplyModal();
    });

    els.applyModalBody.querySelectorAll('[data-am-mode]').forEach(tab => {
      tab.addEventListener('click', () => {
        applyCtx.mode = tab.dataset.amMode;
        applyCtx.customSubject = null;
        applyCtx.customBody = null;
        renderApplyModal();
      });
    });

    const subjEl = document.getElementById('amSubject');
    const bodyEl = document.getElementById('amBody');
    const sendLink = document.getElementById('amSendMailLink');
    const syncMailto = () => {
      if (subjEl) applyCtx.customSubject = subjEl.value;
      if (bodyEl) applyCtx.customBody = bodyEl.value;
      if (sendLink) {
        const curSub = subjEl ? subjEl.value : tailored.subject;
        const curBody = bodyEl ? bodyEl.value : tailored.body;
        sendLink.href = `mailto:${tailored.toEmail}?subject=${encodeURIComponent(curSub)}&body=${encodeURIComponent(curBody)}`;
      }
    };
    subjEl?.addEventListener('input', syncMailto);
    bodyEl?.addEventListener('input', syncMailto);

    document.getElementById('amResetMsgBtn')?.addEventListener('click', () => {
      applyCtx.customSubject = null;
      applyCtx.customBody = null;
      renderApplyModal();
    });

    document.getElementById('amCopyMailBtn')?.addEventListener('click', () => {
      const curSub = subjEl ? subjEl.value : tailored.subject;
      const curBody = bodyEl ? bodyEl.value : tailored.body;
      const full = `${tailored.toEmail ? `To: ${tailored.toEmail}\n` : ''}Subject: ${curSub}\n\n${curBody}`;
      navigator.clipboard?.writeText(full).then(
        () => showToast('Tailored email copied!'),
        () => showToast('Copy failed — select and copy text above')
      );
    });

    document.getElementById('amCopyOpenPortalBtn')?.addEventListener('click', () => {
      const curBody = bodyEl ? bodyEl.value : tailored.body;
      navigator.clipboard?.writeText(curBody).catch(() => {});
      showToast('Tailored cover note copied — opening portal!');
      if (/^https?:\/\//i.test(String(portalRaw || '').trim())) {
        window.open(portalRaw.trim(), '_blank', 'noopener,noreferrer');
      }
    });
  }

  /* ========================================================================
     Ecosystem Insights Dashboard + CSV Export + Discover Random + Share Link
     ======================================================================== */
  function openInsightsModal() {
    const total = state.startups.length;
    const startupCnt = state.startups.filter(s => (s.entityType || 'startup') === 'startup').length;
    const companyCnt = total - startupCnt;
    const statesSet = new Set(state.startups.map(s => s.state || 'Tamil Nadu'));
    const hiringLive = state.startups.filter(s => s.hiringVerified).length;
    const tierA = state.startups.filter(s => s.tier === 'Tier A').length;

    const stateCounts = {};
    const secCounts = {};
    const stageCounts = {};
    const cityCounts = {};
    state.startups.forEach(s => {
      const st = s.state || 'Tamil Nadu';
      stateCounts[st] = (stateCounts[st] || 0) + 1;
      secCounts[s.sector] = (secCounts[s.sector] || 0) + 1;
      stageCounts[s.stage] = (stageCounts[s.stage] || 0) + 1;
      cityCounts[s.city] = (cityCounts[s.city] || 0) + 1;
    });

    const stateRows = Object.entries(stateCounts).sort((a, b) => b[1] - a[1]);
    const secRows = Object.entries(secCounts).sort((a, b) => b[1] - a[1]);
    const maxSec = secRows[0]?.[1] || 1;

    const stageOrder = ['Public (Listed)', 'Growth / Series F', 'Series C', 'Series B', 'Acquired', 'Series A', 'Seed', 'Bootstrapped', 'Pre-Seed / Grant'];
    const stageRows = stageOrder.filter(st => stageCounts[st]).map(st => [st, stageCounts[st]]);
    const maxStage = Math.max(...stageRows.map(r => r[1]), 1);

    const cityRows = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]);

    els.insightsBody.innerHTML = `
      <div class="visitor-kpi-banner">
        <div class="vk-head">
          <span class="vk-title"><span class="live-dot"></span>Live Website Reach</span>
          <button type="button" id="insJoinAlertsBtn" class="vk-join-btn">Get Hiring Alerts</button>
        </div>
        <div class="vk-grid">
          <div class="vk-tile"><div class="vk-val" id="vkUniqueVal">${state.visitorStats.uniqueVisitors ?? '—'}</div><div class="vk-label">Unique Visitors</div></div>
          <div class="vk-tile"><div class="vk-val" id="vkTotalVal">${state.visitorStats.totalVisits ?? '—'}</div><div class="vk-label">Total Visits</div></div>
          <div class="vk-tile"><div class="vk-val" id="vkSubsVal">${state.visitorStats.subscribers ?? '—'}</div><div class="vk-label">Email Subscribers</div></div>
        </div>
        <div class="vk-foot">
          <span>Anonymous visit counts + opt-in email IDs only (zero silent tracking).</span>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-tile"><div class="kpi-val">${total}</div><div class="kpi-label">Organizations</div><div class="kpi-sub">${startupCnt} startups · ${companyCnt} companies</div></div>
        <div class="kpi-tile"><div class="kpi-val">${statesSet.size}</div><div class="kpi-label">South States</div></div>
        <div class="kpi-tile"><div class="kpi-val">${tierA}</div><div class="kpi-label">Strong hardware or firmware</div></div>
        <div class="kpi-tile"><div class="kpi-val">${hiringLive}</div><div class="kpi-label">Hiring Flagged</div><div class="kpi-sub">Portal or contact listed</div></div>
      </div>

      <div class="ins-panel">
        <h4>Jump to State</h4>
        <div class="dist-chip-row">
          ${stateRows.map(([st, cnt]) => `
            <button type="button" class="dist-chip" data-ins-state="${escapeHtml(st)}">
              <span>${escapeHtml(st)}</span>
              <span class="cnt">${cnt}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="ins-grid">
        <div class="ins-panel">
          <h4>By Deep-Tech Sector</h4>
          <div class="bar-list">
            ${secRows.map(([id, cnt]) => {
              const sec = sectorMap[id] || { label: id, color: '#64748b' };
              return `
                <button type="button" class="bar-item" data-ins-sector="${id}">
                  <div class="bar-meta"><span>${escapeHtml(sec.label)}</span><span>${cnt}</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / maxSec) * 100)}%;background:${sec.color}"></div></div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="ins-panel">
          <h4>By Funding Stage</h4>
          <div class="bar-list">
            ${stageRows.map(([st, cnt]) => {
              const sm = getStageStyle(st);
              return `
              <button type="button" class="bar-item" data-ins-stage="${escapeHtml(st)}">
                <div class="bar-meta"><span>${escapeHtml(st)}</span><span>${cnt}</span></div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / maxStage) * 100)}%;background:${sm.color}"></div></div>
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="ins-panel">
        <h4>Jump to District</h4>
        <div class="dist-chip-row">
          ${cityRows.map(([city, cnt]) => `
            <button type="button" class="dist-chip" data-ins-city="${escapeHtml(city)}">
              <span>${escapeHtml(city)}</span>
              <span class="cnt">${cnt}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    els.insightsBody.querySelectorAll('[data-ins-state]').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = btn.dataset.insState;
        state.filters.stateName = st;
        state.filters.city = 'all';
        els.insightsBackdrop.classList.add('hidden');
        const meta = STATES.find(item => item.id === st);
        if (meta && map) map.flyTo([meta.lat, meta.lng], meta.zoom, { duration: 0.8 });
        renderAll();
      });
    });
    els.insightsBody.querySelectorAll('[data-ins-sector]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filters.sector = btn.dataset.insSector;
        els.insightsBackdrop.classList.add('hidden');
        renderAll();
      });
    });
    els.insightsBody.querySelectorAll('[data-ins-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filters.stage = btn.dataset.insStage;
        els.stageFilter.value = btn.dataset.insStage;
        els.insightsBackdrop.classList.add('hidden');
        renderAll();
      });
    });
    els.insightsBody.querySelectorAll('[data-ins-city]').forEach(btn => {
      btn.addEventListener('click', () => {
        const city = btn.dataset.insCity;
        state.filters.stateName = 'all';
        state.filters.city = city;
        els.insightsBackdrop.classList.add('hidden');
        const meta = CITIES.find(c => c.id === city);
        if (meta && map) map.flyTo([meta.lat, meta.lng], meta.zoom, { duration: 0.8 });
        renderAll();
      });
    });

    const insJoinAlertsBtn = document.getElementById('insJoinAlertsBtn');
    if (insJoinAlertsBtn) {
      insJoinAlertsBtn.addEventListener('click', () => {
        els.insightsBackdrop.classList.add('hidden');
        openAlertsModal();
      });
    }
    refreshVisitorStats();
    els.insightsBackdrop.classList.remove('hidden');
  }

  function exportCsv() {
    const source = state.savedIds.size > 0 && state.filters.savedOnly
      ? state.startups.filter(s => state.savedIds.has(s.id))
      : getFilteredStartups();

    if (!source.length) {
      showToast('Nothing to export');
      return;
    }

    const cols = ['Name', 'State', 'Sector', 'Stage', 'Funding', 'CEO / Founder', 'Company Email', 'CEO Email', 'VCs / Institutional Investors', 'Notable Angels / Backers', 'City', 'Area', 'New Technology', 'Product', 'Clients', 'Roles', 'Skills', 'Website', 'Careers'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      cols.join(','),
      ...source.map(s => [
        s.name,
        s.state || 'Tamil Nadu',
        sectorMap[s.sector]?.label || s.sector,
        s.stage,
        s.fundingTotal || '',
        s.ceo || window.CONTACTS_MAP?.[s.id]?.ceo || '',
        s.applyEmail || window.CONTACTS_MAP?.[s.id]?.companyEmail || window.VERIFIED_EMAIL_MAP?.[s.id]?.email || '',
        s.ceoEmail || window.CONTACTS_MAP?.[s.id]?.ceoEmail || '',
        s.investors || window.INVESTORS_MAP?.[s.id]?.investors || '',
        s.angels || window.INVESTORS_MAP?.[s.id]?.angels || '',
        s.city,
        s.area || s.city,
        s.newTech || '',
        s.product || '',
        s.clients || '',
        s.roles || '',
        (s.skills || []).join('; '),
        s.website || '',
        s.careers || s.website || '',
      ].map(esc).join(','))
    ];

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `find-your-startup-tn-${source.length}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${source.length} startups to CSV`);
  }

  function surpriseMe() {
    const pool = getFilteredStartups();
    const list = pool.length > 1 ? pool.filter(s => s.id !== state.selectedId) : state.startups;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (!pick) return;
    selectStartup(pick.id, true);
    showToast(`Discovered: ${pick.name} (${pick.city})`);
  }

  function shareSelected() {
    if (!state.selectedId) return;
    const url = new URL(window.location.href);
    url.searchParams.set('startup', state.selectedId);
    const link = url.toString();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).then(
        () => showToast('Direct link copied! Share it anywhere'),
        () => showToast(link)
      );
    } else {
      showToast('Copy URL from address bar');
    }
  }

  /* ========================================================================
     Add / Edit Modal
     ======================================================================== */
  function populateFormSelects() {
    els.fSector.innerHTML = SECTORS.map(s => `<option value="${s.id}">${s.label}</option>`).join('');
  }

  function openModal(existing = null) {
    state.editingId = existing ? existing.id : null;
    els.modalTitle.textContent = existing ? `Edit ${existing.name}` : 'Add a Deep-Tech Startup';
    els.submitFormBtn.textContent = existing ? 'Save Changes' : 'Save Bubble';

    if (existing) {
      els.fName.value = existing.name;
      els.fSector.value = existing.sector;
      els.fStage.value = existing.stage;
      els.fFunding.value = existing.fundingTotal || '';
      els.fTier.value = existing.tier || 'Tier A';
      els.fCity.value = existing.city;
      if (els.fState) els.fState.value = existing.state || 'Tamil Nadu';
      els.fArea.value = existing.area || existing.city;
      if (els.fInvestors) els.fInvestors.value = existing.investors || window.INVESTORS_MAP?.[existing.id]?.investors || '';
      if (els.fAngels) els.fAngels.value = existing.angels || window.INVESTORS_MAP?.[existing.id]?.angels || '';
      els.fTagline.value = existing.tagline;
      els.fProduct.value = existing.product || '';
      els.fClients.value = existing.clients || '';
      els.fRoles.value = existing.roles || '';
      els.fSkills.value = (existing.skills || []).join(', ');
      els.fWebsite.value = existing.website || '';
      els.fCareers.value = existing.careers || '';
      els.fHiringVerified.checked = Boolean(existing.hiringVerified);
      state.pickedCoords = { lat: existing.lat, lng: existing.lng };
    } else {
      els.startupForm.reset();
      els.fStage.value = 'Seed';
      const c = map ? map.getCenter() : { lat: 12.9918, lng: 80.2035 };
      state.pickedCoords = { lat: Number(c.lat.toFixed(5)), lng: Number(c.lng.toFixed(5)) };
    }

    els.fCoordReadout.textContent = `${state.pickedCoords.lat}, ${state.pickedCoords.lng}`;
    els.modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    els.modalBackdrop.classList.add('hidden');
    stopPinPicking(false);
  }

  function startPinPicking() {
    state.pickingPin = true;
    els.modalBackdrop.classList.add('hidden');
    els.pickBanner.classList.remove('hidden');
    els.map.classList.add('picking-pin');
  }

  function stopPinPicking(reopenModal) {
    state.pickingPin = false;
    els.pickBanner.classList.add('hidden');
    els.map.classList.remove('picking-pin');
    if (reopenModal) els.modalBackdrop.classList.remove('hidden');
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const name = els.fName.value.trim();
    if (!name) return;

    const website = els.fWebsite.value.trim();
    const careers = els.fCareers.value.trim() || website;
    const domain = extractDomain(website);

    const payload = {
      id: state.editingId || `custom_${Date.now()}`,
      name,
      state: (els.fState && els.fState.value) || 'Tamil Nadu',
      city: els.fCity.value.trim() || 'Chennai',
      area: els.fArea.value.trim() || els.fCity.value.trim(),
      exactLocation: true,
      sector: els.fSector.value,
      stage: els.fStage.value,
      fundingTotal: els.fFunding.value.trim() || els.fStage.value,
      investors: (els.fInvestors && els.fInvestors.value.trim()) || '',
      angels: (els.fAngels && els.fAngels.value.trim()) || '',
      tier: els.fTier.value,
      lat: state.pickedCoords.lat,
      lng: state.pickedCoords.lng,
      tagline: els.fTagline.value.trim(),
      product: els.fProduct.value.trim() || els.fTagline.value.trim(),
      clients: els.fClients.value.trim() || 'Not publicly disclosed',
      roles: els.fRoles.value.trim(),
      skills: els.fSkills.value.split(',').map(k => k.trim()).filter(Boolean).slice(0, 8),
      website,
      careers,
      officialDomain: domain,
      hiringChannel: careers || domain || 'Check official website',
      hiringVerified: els.fHiringVerified.checked,
      source: 'User added',
    };

    if (state.editingId) {
      const idx = state.startups.findIndex(i => i.id === state.editingId);
      if (idx !== -1) state.startups[idx] = { ...state.startups[idx], ...payload };
      showToast(`Updated ${payload.name}`);
    } else {
      state.startups.unshift(payload);
      showToast(`Added ${payload.name} (${payload.stage})`);
    }

    saveStartups();
    closeModal();
    renderAll();
    selectStartup(payload.id, true);
  }

  /* ========================================================================
     Events & Helpers
     ======================================================================== */
  function bindEvents() {
    els.searchInput.addEventListener('input', (e) => {
      state.filters.query = e.target.value;
      renderAll();
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); els.searchInput.focus(); }
      if (e.key === 'Escape') {
        const creatorModal = document.getElementById('creatorBackdrop');
        if (state.pickingPin) stopPinPicking(true);
        else if (creatorModal && !creatorModal.classList.contains('hidden')) creatorModal.classList.add('hidden');
        else if (els.applyBackdrop && !els.applyBackdrop.classList.contains('hidden')) closeApplyModal();
        else if (els.jobsBackdrop && !els.jobsBackdrop.classList.contains('hidden')) window.JobsHub?.close?.();
        else if (els.projectsBackdrop && !els.projectsBackdrop.classList.contains('hidden')) window.ProjectsLab?.close?.();
        else if (els.alertsBackdrop && !els.alertsBackdrop.classList.contains('hidden')) closeAlertsModal();
        else if (!els.insightsBackdrop.classList.contains('hidden')) els.insightsBackdrop.classList.add('hidden');
        else if (!els.modalBackdrop.classList.contains('hidden')) closeModal();
        else if (!els.detailDrawer.classList.contains('hidden')) closeDrawer();
      }
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (!inInput && !e.ctrlKey && !e.metaKey) {
        if (e.key.toLowerCase() === 'r') surpriseMe();
        if (e.key.toLowerCase() === 's' && state.selectedId) toggleSaved(state.selectedId);
      }
    });

    els.surpriseBtn.addEventListener('click', surpriseMe);
    if (els.jobsBtn) els.jobsBtn.addEventListener('click', () => openJobsHub());
    if (els.closeJobsBtn) els.closeJobsBtn.addEventListener('click', () => window.JobsHub?.close?.());
    if (els.jobsBackdrop) els.jobsBackdrop.addEventListener('click', (e) => { if (e.target === els.jobsBackdrop) window.JobsHub?.close?.(); });
    if (els.projectsBtn) els.projectsBtn.addEventListener('click', () => openProjectsHub(state.filters.sector !== 'all' ? state.filters.sector : 'all', null));
    if (els.closeProjectsBtn) els.closeProjectsBtn.addEventListener('click', () => window.ProjectsLab?.close?.());
    if (els.projectsBackdrop) els.projectsBackdrop.addEventListener('click', (e) => { if (e.target === els.projectsBackdrop) window.ProjectsLab?.close?.(); });
    els.insightsBtn.addEventListener('click', openInsightsModal);
    if (els.alertsBtn) els.alertsBtn.addEventListener('click', openAlertsModal);
    if (els.closeAlertsBtn) els.closeAlertsBtn.addEventListener('click', closeAlertsModal);
    if (els.cancelAlertsBtn) els.cancelAlertsBtn.addEventListener('click', closeAlertsModal);
    if (els.alertsBackdrop) els.alertsBackdrop.addEventListener('click', (e) => { if (e.target === els.alertsBackdrop) closeAlertsModal(); });
    if (els.alertsForm) els.alertsForm.addEventListener('submit', handleAlertsSubmit);
    els.closeInsightsBtn.addEventListener('click', () => els.insightsBackdrop.classList.add('hidden'));
    els.insightsBackdrop.addEventListener('click', (e) => { if (e.target === els.insightsBackdrop) els.insightsBackdrop.classList.add('hidden'); });
    els.savedFilterBtn.addEventListener('click', () => {
      state.filters.savedOnly = !state.filters.savedOnly;
      renderAll();
    });
    els.drawerSaveBtn.addEventListener('click', () => { if (state.selectedId) toggleSaved(state.selectedId); });
    els.drawerShareBtn.addEventListener('click', shareSelected);
    els.exportCsvBtn.addEventListener('click', exportCsv);

    const entitySegEl = document.getElementById('entitySeg');
    if (entitySegEl) {
      entitySegEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-entity]');
        if (!btn) return;
        state.filters.entityType = btn.dataset.entity;
        renderAll();
      });
    }

    if (els.statePills) {
      els.statePills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-state]');
        if (!btn) return;
        state.filters.stateName = btn.dataset.state;
        state.filters.city = 'all';
        const meta = STATES.find(st => st.id === state.filters.stateName);
        if (meta && map) map.flyTo([meta.lat, meta.lng], meta.zoom, { duration: 0.85 });
        renderAll();
      });
    }

    els.cityPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-city]');
      if (!btn) return;
      state.filters.city = btn.dataset.city;
      if (state.filters.city === 'all') {
        const meta = STATES.find(st => st.id === state.filters.stateName) || STATES[0];
        if (meta && map) map.flyTo([meta.lat, meta.lng], meta.zoom, { duration: 0.8 });
      } else {
        const meta = CITIES.find(c => c.id === state.filters.city);
        if (meta && map) map.flyTo([meta.lat, meta.lng], meta.zoom, { duration: 0.8 });
      }
      renderAll();
    });

    els.sectorPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sector]');
      if (!btn) return;
      state.filters.sector = state.filters.sector === btn.dataset.sector ? 'all' : btn.dataset.sector;
      renderAll();
    });

    if (els.clearSectorBtn) {
      els.clearSectorBtn.addEventListener('click', () => {
        state.filters.sector = 'all';
        renderAll();
      });
    }

    els.stageFilter.addEventListener('change', (e) => { state.filters.stage = e.target.value; renderAll(); });
    if (els.stageLegend) {
      els.stageLegend.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-leg-stage]');
        if (!btn) return;
        const st = btn.dataset.legStage;
        state.filters.stage = state.filters.stage === st ? 'all' : st;
        els.stageFilter.value = state.filters.stage;
        renderAll();
      });
    }
    els.tierFilter.addEventListener('change', (e) => { state.filters.tier = e.target.value; renderAll(); });
    if (els.profitFilter) {
      els.profitFilter.addEventListener('change', (e) => { state.filters.profit = e.target.value; renderAll(); });
    }
    if (els.incubatorFilter) {
      els.incubatorFilter.addEventListener('change', (e) => { state.filters.incubator = e.target.value; renderAll(); });
    }
    if (els.hiringStatusFilter) {
      els.hiringStatusFilter.addEventListener('change', (e) => { state.filters.hiringStatus = e.target.value; renderAll(); });
    }
    if (els.clearAllFiltersBtn) {
      els.clearAllFiltersBtn.addEventListener('click', () => els.clearFiltersBtn?.click());
    }
    if (els.firmwareToggle) {
      els.firmwareToggle.addEventListener('click', () => {
        state.filters.firmwareOnly = !state.filters.firmwareOnly;
        renderAll();
      });
    }
    els.hiringToggle.addEventListener('click', () => {
      state.filters.hiringVerifiedOnly = !state.filters.hiringVerifiedOnly;
      els.hiringToggle.classList.toggle('active', state.filters.hiringVerifiedOnly);
      renderAll();
    });
    if (els.earlyStageToggle) {
      els.earlyStageToggle.addEventListener('click', () => {
        state.filters.showEarlyStage = !state.filters.showEarlyStage;
        renderAll();
      });
    }

    els.clearFiltersBtn.addEventListener('click', () => {
      state.filters = { stateName: 'all', city: 'all', entityType: 'all', sector: 'all', stage: 'all', tier: 'all', profit: 'all', incubator: 'all', hiringStatus: 'all', firmwareOnly: false, hiringVerifiedOnly: false, showEarlyStage: false, savedOnly: false, query: '' };
      els.searchInput.value = '';
      els.stageFilter.value = 'all';
      els.tierFilter.value = 'all';
      if (els.profitFilter) els.profitFilter.value = 'all';
      if (els.incubatorFilter) els.incubatorFilter.value = 'all';
      if (els.hiringStatusFilter) els.hiringStatusFilter.value = 'all';
      if (els.firmwareToggle) els.firmwareToggle.classList.remove('active');
      els.hiringToggle.classList.remove('active');
      if (els.earlyStageToggle) els.earlyStageToggle.classList.remove('active');
      map?.flyTo([13.05, 78.55], 6, { duration: 0.8 });
      renderAll();
    });

    els.resetDataBtn.addEventListener('click', () => {
      state.startups = structuredClone(window.TN_INITIAL_STARTUPS);
      saveStartups();
      closeDrawer();
      renderAll();
      showToast(`Restored all ${state.startups.length} verified startups`);
    });

    els.startupList.addEventListener('click', (e) => {
      const starBtn = e.target.closest('[data-star-id]');
      if (starBtn) {
        e.stopPropagation();
        toggleSaved(starBtn.dataset.starId);
        return;
      }
      const card = e.target.closest('.list-card');
      if (!card) return;
      selectStartup(card.dataset.id, true);
      els.sidebar.classList.remove('mobile-open');
    });
    els.startupList.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.list-card');
      const id = card ? card.dataset.id : null;
      if (id !== state.hoveredId) { state.hoveredId = id; highlightBubble(id); }
    });
    els.startupList.addEventListener('mouseleave', () => { state.hoveredId = null; highlightBubble(null); });

    els.collapseSidebarBtn.addEventListener('click', () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      els.app.classList.toggle('sidebar-is-collapsed', state.sidebarCollapsed);
    });
    els.toggleSidebarBtn.addEventListener('click', () => els.sidebar.classList.toggle('mobile-open'));
    els.zoomInBtn.addEventListener('click', () => map?.zoomIn());
    els.zoomOutBtn.addEventListener('click', () => map?.zoomOut());
    els.recenterBtn.addEventListener('click', () => {
      state.filters.stateName = 'all';
      state.filters.city = 'all';
      renderAll();
      map?.flyTo([13.05, 78.55], 6, { duration: 0.8 });
    });
    els.closeDrawerBtn.addEventListener('click', closeDrawer);
    els.openSubmitBtn.addEventListener('click', () => openModal(null));
    els.closeModalBtn.addEventListener('click', closeModal);
    els.cancelModalBtn.addEventListener('click', closeModal);
    els.modalBackdrop.addEventListener('click', (e) => { if (e.target === els.modalBackdrop) closeModal(); });
    if (els.closeApplyBtn) els.closeApplyBtn.addEventListener('click', closeApplyModal);
    if (els.applyBackdrop) els.applyBackdrop.addEventListener('click', (e) => { if (e.target === els.applyBackdrop) closeApplyModal(); });
    els.pickOnMapBtn.addEventListener('click', startPinPicking);
    els.cancelPickBtn.addEventListener('click', () => stopPinPicking(true));
    els.startupForm.addEventListener('submit', handleFormSubmit);
  }

  function extractDomain(url) {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./i, '');
    } catch (_) {
      return '';
    }
  }

  function sanitizeLink(url) {
    const val = String(url ?? '').trim();
    if (/^(https?:\/\/|mailto:)/i.test(val)) return escapeHtml(val);
    return '#';
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2600);
  }

  function openJobsHub() {
    if (!window.JobsHub) return;
    window.JobsHub.open({
      getStartups: () => state.startups,
      showToast,
      onJumpStartup: (sid) => selectStartup(sid, true),
      onApply: (startup, role) => {
        const contactRec = window.CONTACTS_MAP?.[startup.id];
        const hasEmail = Boolean(contactRec?.companyEmail || startup.applyEmail || window.VERIFIED_EMAIL_MAP?.[startup.id]?.email);
        openApplyModal(startup, hasEmail ? 'email' : 'portal', role || null);
      },
    });
  }

  function openProjectsHub(sectorId = 'all', projectId = null) {
    if (!window.ProjectsLab) return;
    window.ProjectsLab.open({
      sector: sectorId || 'all',
      projectId: projectId || null,
      resetView: !projectId,
      getStartups: () => state.startups,
      showToast,
      onJumpStartup: (sid) => selectStartup(sid, true),
      onFilterSector: (sec) => {
        state.filters.sector = sec;
        state.filters.stateName = 'all';
        state.filters.city = 'all';
        map?.flyTo([13.05, 78.55], 6, { duration: 0.7 });
        renderAll();
        showToast(`Filtered map to ${sectorMap[sec]?.label || sec}`);
      },
    });
  }

  /* ========================================================================
     Live Visitor Counter (anonymous) + Opt-In Email Alerts Signup
     ======================================================================== */
  function getVisitorId() {
    try {
      let vid = localStorage.getItem(VID_KEY);
      if (!vid) {
        vid = 'fys_' + (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
        localStorage.setItem(VID_KEY, vid);
      }
      return vid;
    } catch (_) {
      return '';
    }
  }

  function applyVisitorStats(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.totalVisits === 'number') state.visitorStats.totalVisits = data.totalVisits;
    if (typeof data.uniqueVisitors === 'number') state.visitorStats.uniqueVisitors = data.uniqueVisitors;
    if (typeof data.subscribers === 'number') state.visitorStats.subscribers = data.subscribers;
    const uEl = document.getElementById('vkUniqueVal');
    const tEl = document.getElementById('vkTotalVal');
    const sEl = document.getElementById('vkSubsVal');
    if (uEl && state.visitorStats.uniqueVisitors !== null) uEl.textContent = String(state.visitorStats.uniqueVisitors);
    if (tEl && state.visitorStats.totalVisits !== null) tEl.textContent = String(state.visitorStats.totalVisits);
    if (sEl && state.visitorStats.subscribers !== null) sEl.textContent = String(state.visitorStats.subscribers);
  }

  async function trackVisitor() {
    try {
      const vid = getVisitorId();
      const alreadyCounted = sessionStorage.getItem(VISIT_SESS_KEY) === '1';
      if (alreadyCounted) {
        const res = await fetch('/api/visitors', { method: 'GET' });
        if (res.ok) applyVisitorStats(await res.json());
        return;
      }
      sessionStorage.setItem(VISIT_SESS_KEY, '1');
      const res = await fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vid }),
      });
      if (res.ok) applyVisitorStats(await res.json());
    } catch (_) { /* silent fallback on offline/local static preview */ }
  }

  async function refreshVisitorStats() {
    try {
      const res = await fetch('/api/visitors', { method: 'GET' });
      if (res.ok) applyVisitorStats(await res.json());
    } catch (_) {}
  }

  function openAlertsModal() {
    if (!els.alertsBackdrop) return;
    const user = window.AuthGate?.getUser?.();
    if (!user) {
      showToast('Please sign in first to subscribe to hiring alerts.');
      window.AuthGate?.showGate?.('Please sign in or create an account to subscribe to hiring alerts.');
      return;
    }
    if (els.alStatusMsg) { els.alStatusMsg.className = 'al-status hidden'; els.alStatusMsg.textContent = ''; }
    if (els.alName && !els.alName.value && user.name) els.alName.value = user.name;
    if (els.alEmail) {
      els.alEmail.value = user.email || '';
      els.alEmail.readOnly = Boolean(user.email);
      els.alEmail.title = user.email ? 'Uses your signed-in account email' : '';
    }
    const savedResume = window.ResumeApply?.getStoredResume?.();
    if (savedResume) {
      if (els.alName && !els.alName.value && savedResume.name) els.alName.value = savedResume.name;
    }
    els.alertsBackdrop.classList.remove('hidden');
  }

  function closeAlertsModal() {
    if (els.alertsBackdrop) els.alertsBackdrop.classList.add('hidden');
  }

  async function handleAlertsSubmit(e) {
    e.preventDefault();
    const user = window.AuthGate?.getUser?.();
    if (!user) {
      showToast('Please sign in first to subscribe to hiring alerts.');
      window.AuthGate?.showGate?.('Please sign in or create an account to subscribe to hiring alerts.');
      return;
    }
    const email = (els.alEmail?.value || '').trim();
    const consent = Boolean(els.alConsent?.checked);
    if (!email || !consent) {
      if (els.alStatusMsg) {
        els.alStatusMsg.className = 'al-status err';
        els.alStatusMsg.textContent = 'Please enter a valid email ID and check the consent box.';
      }
      return;
    }
    if (els.alSubmitBtn) { els.alSubmitBtn.disabled = true; els.alSubmitBtn.textContent = 'Saving...'; }
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: (els.alName?.value || '').trim(),
          interest: els.alInterest?.value || '',
          state: els.alState?.value || 'All South India',
          consent: true,
          vid: getVisitorId(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          showToast('Please sign in first to subscribe to hiring alerts.');
          window.AuthGate?.showGate?.('Your session expired. Please sign in to subscribe to hiring alerts.');
        }
        throw new Error(data.error || 'Could not save your signup right now.');
      }
      if (typeof data.count === 'number') {
        state.visitorStats.subscribers = data.count;
        applyVisitorStats(state.visitorStats);
      }
      if (data.confirmationRequired) {
        if (els.alStatusMsg) {
          els.alStatusMsg.className = 'al-status ok';
          els.alStatusMsg.textContent = data.message || 'Check your inbox for a confirmation link (valid for 24 hours). You will not receive alerts until you confirm.';
        }
        showToast('Check your inbox to confirm hiring alerts.');
      } else {
        if (els.alStatusMsg) {
          els.alStatusMsg.className = 'al-status ok';
          els.alStatusMsg.textContent = data.message || 'Your hiring alert preferences have been updated.';
        }
        showToast('Hiring alert preferences updated!');
        setTimeout(() => closeAlertsModal(), 1500);
      }
    } catch (err) {
      if (els.alStatusMsg) {
        els.alStatusMsg.className = 'al-status err';
        els.alStatusMsg.textContent = err?.message || 'Subscription failed. Please try again.';
      }
    } finally {
      if (els.alSubmitBtn) { els.alSubmitBtn.disabled = false; els.alSubmitBtn.textContent = 'Subscribe'; }
    }
  }

  /* Hidden Creator Signature — Heisenberg (Starwin) */
  function isCreatorQuery(q) {
    return q === 'heisenberg' || q === 'starwin' || q === 'say my name';
  }

  function openCreatorModal() {
    const backdrop = document.getElementById('creatorBackdrop');
    if (backdrop) backdrop.classList.remove('hidden');
  }

  function initCreatorEasterEgg() {
    const backdrop = document.getElementById('creatorBackdrop');
    const closeBtn = document.getElementById('closeCreatorBtn');
    const brandMark = document.querySelector('.brand-mark');

    if (closeBtn && backdrop) closeBtn.addEventListener('click', () => backdrop.classList.add('hidden'));
    if (backdrop) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.add('hidden'); });

    // 5 quick clicks on the 3-dot logo mark opens the hidden creator card
    if (brandMark) {
      let clicks = 0;
      let timer = null;
      brandMark.addEventListener('click', () => {
        clicks += 1;
        clearTimeout(timer);
        if (clicks >= 5) {
          clicks = 0;
          openCreatorModal();
          return;
        }
        timer = setTimeout(() => { clicks = 0; }, 1600);
      });
    }

    // Console signature & callable helper
    try {
      console.log(
        '%c He %cisenberg  ·  Real name: %cStarwin',
        'background:#145334;color:#fff;font-weight:800;font-size:13px;padding:2px 4px;border:1px solid #fff;border-radius:3px;',
        'color:#0f172a;font-weight:700;font-size:13px;',
        'color:#059669;font-weight:800;font-size:13px;'
      );
      console.log('%c"Say my name." Run heisenberg() or search "Heisenberg" / "Starwin" on the map.', 'color:#64748b;font-size:11px;');
      window.heisenberg = () => {
        openCreatorModal();
        return { alias: 'Heisenberg', realName: 'Starwin', project: 'Find Your Startup', quote: 'Say my name.' };
      };
    } catch (_) {}
  }
})();

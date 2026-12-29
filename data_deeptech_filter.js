/* ==========================================================================
   Strict Deep-Tech Filter — Find Your Startup
   Removes pure SaaS, IT/AI consulting agencies, cloud GPU rentals, KYC/video
   analytics dashboards, drone resellers/services, EV maintenance networks,
   engineering consultancies, prefab cabins, consumer sprays & lifestyle e-bikes.
   Also scrubs any cached non-deep-tech entries from localStorage for returning
   visitors. Result: 195 -> 167 pure deep-tech startups across TN, KA, TS, KL, AP.
   ========================================================================== */
(function () {
  const NON_DEEPTECH_IDS = new Set([
    // Pure SaaS / cloud / video analytics / AI agency / software-only platforms
    'uniphore',       // Enterprise CX / voice AI SaaS
    'madstreetden',   // Retail & document automation SaaS (Vue.ai)
    'jarvislabs',     // On-demand GPU cloud rental platform
    'hyperverge',     // Fintech KYC / ID verification SDK
    'countai',        // Factory camera video analytics / OEE SaaS
    'forcesight',     // Video anomaly detection SaaS
    'cosai',          // Highway traffic video analytics SaaS
    'lansub',         // Industrial productivity SaaS
    'aivar',          // AI consulting / voice / agentic studio
    'thazhal',        // Satellite imagery analytics software
    'ts_huviair',     // Construction drone video monitoring SaaS
    'tn2_katomaran',  // Smart-city VSaaS / ANPR software
    'ka2_skylark',    // Enterprise drone worksite SaaS / UTM software
    'ka2_aayatana',   // AI & blockchain EV battery passport software
    // Services, resellers, training schools, maintenance networks & legacy plant
    'dedroneworld',   // Drone parts reseller + DGCA training
    'oscar',          // Standard solar BLDC water pumps & on-grid installs
    'raphael',        // Commercial drone spraying, LiDAR & light-show services
    'ka2_evcure',     // Multi-brand EV repair & maintenance network
    'sm_aetos',       // CFD / MBSE engineering consulting services
    'tarcin',         // Robotic training kits & contract PCBs
    'tamizhtech',     // Contract PCB fabrication & prototyping services
    'ap_transasia_amtz', // Mature legacy IVD corporation plant (not a startup)
    // Non-deep-tech consumer / prefab / chemical / agritech
    'modulushousing', // Prefab modular steel cabins
    'alzira',         // Anti-fog optical sprays & lens cleaners
    'kl2_vaan',       // Lifestyle urban e-bikes / mopeds
    'ts2_atumobile',  // Retro-styled electric bike assembly
    'ka2_bucolic',    // Compact IoT greenhouses / hydroponics
    'ap_kshemin',     // Connected vehicle diagnostics & fleet telematics
  ]);

  window.NON_DEEPTECH_IDS = NON_DEEPTECH_IDS;

  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS = window.TN_INITIAL_STARTUPS.filter(
      (s) => s && !NON_DEEPTECH_IDS.has(s.id)
    );
  }

  // Scrub cached non-deep-tech startups from returning browsers' localStorage
  try {
    const key = 'south_india_deeptech_v6';
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter((s) => s && !NON_DEEPTECH_IDS.has(s.id));
        if (cleaned.length !== parsed.length) {
          localStorage.setItem(key, JSON.stringify(cleaned));
        }
      }
    }
  } catch (_) {}

  // Ensure Project Lab & Live Roles never surface removed non-deep-tech startups
  const PROJECT_PATCHES = {
    prj_ai_1: {
      whyCompaniesHire: 'Frontier AI teams like Sarvam AI and CraftifAI reject basic RAG demos — adding hybrid retrieval, reranking, and quantitative evals immediately puts you in the top 5%.',
      targetStartups: ['ka_sarvam', 'ka_krutrim', 'sm_craftifai', 'ka_qpiai'],
    },
    prj_ai_2: {
      whyCompaniesHire: 'Industrial AI & vision startups (Detect, Jidoka, Frinks AI, Tonbo) hire engineers who squeeze real FPS/accuracy out of limited edge compute.',
      targetStartups: ['detect', 'tn2_jidoka', 'sm_frinks', 'ka2_tonbo'],
    },
    prj_ai_3: {
      whyCompaniesHire: 'Directly mirrors Sarvam AI (Inference/MLOps), Krutrim, and CraftifAI platform/SRE hiring requirements.',
      targetStartups: ['ka_sarvam', 'ka_krutrim', 'sm_craftifai', 'sm_frinks'],
    },
    prj_mt_1: { targetStartups: ['fabheads', 'thinkmetal', 'ka3_ethereal', 'ka2_pravartya'] },
    prj_io_1: { targetStartups: ['xyma', 'tn2_refroid', 'ka2_elagori', 'detect'] },
    prj_io_2: { targetStartups: ['xyma', 'ka2_elagori', 'tan90', 'kl_tranzmeo'] },
    prj_cl_1: { targetStartups: ['solinas', 'planys', 'ka3_uravu', 'tan90'] },
    prj_cl_2: { targetStartups: ['tan90', 'ka_exponent', 'tn2_refroid', 'ts_arkle'] },
    prj_cl_3: { targetStartups: ['tan90', 'tn2_refroid', 'ka3_uravu'] },
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (window.LIVE_ROLES_MAP) {
      NON_DEEPTECH_IDS.forEach((id) => { delete window.LIVE_ROLES_MAP[id]; });
    }
    if (Array.isArray(window.DEEPTECH_PROJECTS)) {
      window.DEEPTECH_PROJECTS.forEach((p) => {
        const patch = PROJECT_PATCHES[p.id];
        if (patch) {
          if (patch.whyCompaniesHire) p.whyCompaniesHire = patch.whyCompaniesHire;
          if (patch.targetStartups) p.targetStartups = patch.targetStartups;
        } else if (Array.isArray(p.targetStartups)) {
          p.targetStartups = p.targetStartups.filter((id) => !NON_DEEPTECH_IDS.has(id));
        }
      });
    }
  });
})();

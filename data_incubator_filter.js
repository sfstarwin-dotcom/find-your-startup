/* ==========================================================================
   Incubator-Stage Startup Removal Filter (-18)
   Removes strictly incubator-stage entries (Pre-Seed / Bootstrapped with
   incubation-only status and no VC round or standalone grant scheme).
   Total dataset after removal: 355 - 18 = 337 (224 startups + 113 companies).
   Kept intentionally (12 incubator-affiliated entries that hold Seed rounds
   or standalone state/central grant funding):
   - Grant-backed Pre-Seed (3): tn4_vyoma (TANSEED), tn4_taara (NM-ICPS),
     kl4_xboson (KSUM).
   - Seed-stage (9): tn4_medisimvr, w4_tn_quarkitech, w4_tn_kapindra,
     w4_ts_logyai, w5_tn_welkinrim, w5_tn_augurai, w5_kl_nawe,
     w7_tn_crobot, w7_tn_robonetics.
   ========================================================================== */
(function () {
  const REMOVED_IDS = new Set([
    'vayujal',           // VayuJal Technologies — Grant / Early Incubated
    'scrapify',          // Scrapify Ecotech — Pre-Seed / Incubated Grant
    'imrobonix',         // Imrobonix — Early Stage / Incubated
    'ap_robocoupler',    // Robocoupler — Incubated / Grant
    'tn2_fabforge',      // Fabforge Innovations — Incubated / Grant
    'tn2_civimastro',    // CiviMastro Technologies — Incubated
    'tn2_xera',          // Xera Robotics — Incubated
    'ka2_physicsmotors', // Physics Motors — Incubated (Hubballi)
    'ka2_pravartya',     // Pravartya Labs — Early / Incubated
    'ka2_elagori',       // E-LAGORi — Incubated (Mangaluru)
    'tn4_shakra',        // Shakra Innovations — Pre-Seed / IITM Pravartak Incubated
    'tn4_kornerstone',   // Kornerstone Devices — Pre-Seed / HTIC Incubated
    'ap4_canmed',        // CANMED Healthcare — Pre-Seed / AMTZ Incubated
    'ap4_bioweave',      // BioWeave LifeSciences — Pre-Seed / AMTZ Incubated
    'ap4_dentobot',      // Dentobot — Pre-Seed / AIC-AMTZ MediValley
    'w4_ts_predictml',   // PredictML.AI — iTIC IITH Incubated
    'w5_ka_quantumclk',  // QuantumCLK Technologies — Grant / CNEST TBI Incubated
    'w7_tn_3dsirpi',     // 3D Sirpi Printing Solutions — SASTRA FIRST TBI Incubated
  ]);

  window.REMOVED_INCUBATOR_IDS = [...REMOVED_IDS];

  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS = window.TN_INITIAL_STARTUPS.filter((s) => s && !REMOVED_IDS.has(s.id));
  }

  [
    window.GOVT_FUNDING_MAP,
    window.VERIFIED_EMAIL_MAP,
    window.CONTACTS_MAP,
    window.INVESTORS_MAP,
    window.FOUNDED_YEARS_MAP,
    window.LIVE_ROLES_MAP,
  ].forEach((m) => {
    if (!m || typeof m !== 'object') return;
    REMOVED_IDS.forEach((id) => { delete m[id]; });
  });
})();

/* ==========================================================================
   Incubator Startup Classifier & Tags (Restores all 18 previously removed)
   - All 355 pure deep-tech organizations stay in the dataset (242 startups +
     113 companies).
   - Tags:
     * INCUBATOR_ONLY_IDS (18): Pre-Seed / Bootstrapped entries marked as
       incubation-only (no VC round or standalone grant scheme).
     * INCUBATOR_AFFILIATED_IDS (12): Incubator-affiliated entries that also
       hold a Seed round or standalone state/central grant program.
   ========================================================================== */
(function () {
  const INCUBATOR_ONLY_IDS = new Set([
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

  const INCUBATOR_AFFILIATED_IDS = new Set([
    'tn4_vyoma',         // TANSEED & IITM Pravartak
    'tn4_taara',         // NM-ICPS & IITM Pravartak
    'kl4_xboson',        // KSUM & Maker Village
    'tn4_medisimvr',     // Seed (The Chennai Angels & HTIC)
    'w4_tn_quarkitech',  // Seed / IITM Incubated
    'w4_tn_kapindra',    // Seed / IITM Incubated
    'w4_ts_logyai',      // Seed / CIE IIITH Incubated
    'w5_tn_welkinrim',   // Seed / Forge Backed
    'w5_tn_augurai',     // Seed / SASTRA TBI & Forge
    'w5_kl_nawe',        // Seed / KSUM & NITC TBI
    'w7_tn_crobot',      // Seed / SASTRA TBI Incubated
    'w7_tn_robonetics',  // Seed / SASTRA TBI Incubated
  ]);

  window.INCUBATOR_ONLY_IDS = INCUBATOR_ONLY_IDS;
  window.INCUBATOR_AFFILIATED_IDS = INCUBATOR_AFFILIATED_IDS;

  window.getIncubatorStatus = function (s) {
    if (!s) return 'none';
    if (INCUBATOR_ONLY_IDS.has(s.id)) return 'only';
    if (INCUBATOR_AFFILIATED_IDS.has(s.id)) return 'affiliated';
    return 'none';
  };

  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS.forEach((s) => {
      const st = window.getIncubatorStatus(s);
      s.incubatorStatus = st;
      s.isIncubatorOnly = st === 'only';
      s.isIncubator = st !== 'none';
    });
  }
})();

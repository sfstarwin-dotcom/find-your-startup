/* ==========================================================================
   Deep-Tech Entity Classification (Startups vs Companies) + Geo/Count Integrity
   Both segments are 100% pure deep-tech:
     - 'startup' (194): Early-to-growth private venture-backed, grant-funded,
                        seed & bootstrapped deep-tech startups.
     - 'company'  (32): Publicly listed (NSE/BSE), acquired / corporate
                        subsidiaries, and established deep-tech R&D/mfg firms.
   Also adds missing Bhimavaram city hub to TN_CITIES and scrubs stale cached
   localStorage records so displayed counts always match the verified 226 list.
   ========================================================================== */
(function () {
  const COMPANY_IDS = {
    // Publicly Listed (12)
    datapatterns: 'Public (Listed · NSE/BSE)',
    ather: 'Public (Listed · EV OEM)',
    tn4_spel: 'Public (Listed · BSE OSAT)',
    sm_ideaforge_blr: 'Public (Listed · NSE/BSE)',
    ts_zen: 'Public (Listed · NSE)',
    ts_moschip: 'Public (Listed · NSE)',
    ts_hbl: 'Public (Listed · NSE)',
    ts2_apollomicro: 'Public (Listed · NSE)',
    ts4_astramwp: 'Public (Listed · NSE/BSE)',
    ts4_mtar: 'Public (Listed · NSE/BSE)',
    ts4_olectra: 'Public (Listed · NSE/BSE)',
    ap4_avantel: 'Public (Listed · NSE/BSE)',

    // Acquired / Corporate Subsidiaries / JVs (10)
    dhaksha: 'Acquired · Murugappa / Coromandel',
    grinntech: 'Acquired · Yuma Energy',
    ka_generalaero: 'Acquired · Adani Defence',
    ka2_saankhya: 'Acquired · Tejas / Tata',
    ka2_c2i: 'Acquired · Infineon',
    ka3_tessolve: 'Acquired · Hero Electronix',
    ka4_alphadesign: 'Acquired · Adani Defence Subsidiary',
    kl_asimov: 'Acquired · Zoho Corp',
    ts3_cyientsemi: 'Corporate Subsidiary · Cyient',
    ts_azista: 'Joint Venture · Azista + BST',

    // Established / Mature Deep-Tech R&D & Manufacturing Companies (10)
    ts_raghuvamsi: 'Established Aerospace Mfg (2004)',
    ts2_vem: 'Established Defence Mfg (1988)',
    ts2_ananth: 'Established Aerospace/Sat Firm (1992)',
    ts2_soctronics: 'Established VLSI Firm',
    ka3_coreel: 'Established Defence/VLSI Firm',
    ka4_ittiam: 'Established DSP/Media Co (2001)',
    tn4_polymatech: 'Established Opto-Semiconductor Mfg',
    ts4_unistring: 'Established Defence Electronics Co',
    kl4_agappe: 'Established IVD Leader (1995)',
    ap4_sankhya: 'Established Systems/EDA Co (1998)',

    // Wave 4 Publicly Listed (NSE/BSE / PSU)
    w4_tn_cumi: 'Public (Listed · NSE: CARBORUNIV)',
    w4_tn_syrmasgs: 'Public (Listed · NSE: SYRMA)',
    w4_tn_lmw: 'Public (Listed · NSE: LMW)',
    w4_ka_bel: 'Public PSU (NSE: BEL)',
    w4_ka_hal: 'Public PSU (NSE: HAL)',
    w4_ka_kaynes: 'Public (Listed · NSE: KAYNES)',
    w4_ka_tejas: 'Public · Tata Group (NSE: TEJASNET)',
    w4_ka_centum: 'Public (Listed · NSE: CENTUM)',
    w4_ka_beml: 'Public PSU (NSE: BEML)',
    w4_ka_biocon: 'Public (Listed · NSE: BIOCON)',
    w4_ka_olaelectric: 'Public (Listed · NSE: OLAELEC)',
    w4_ts_bdl: 'Public PSU (NSE: BDL)',
    w4_ts_midhani: 'Public PSU (NSE: MIDHANI)',
    w4_ts_cyientdlm: 'Public (Listed · NSE: CYIENTDLM)',
    w4_ts_premierenergies: 'Public (Listed · NSE: PREMIERENE)',
    w4_ts_amararaja: 'Public (Listed · NSE: ARE&M)',
    w4_ts_laurus: 'Public (Listed · NSE: LAURUSLABS)',
    w4_ts_gland: 'Public (Listed · NSE: GLAND)',
    w4_ts_divis: 'Public (Listed · NSE: DIVISLAB)',
    w4_kl_cochinshipyard: 'Public PSU (NSE: COCHINSHIP)',

    // Wave 4 Acquired / Corporate / PSU / Established Deep-Tech
    w4_tn_trivitron: 'Established MedTech OEM (1997)',
    w4_tn_teal: 'Corporate Subsidiary · Titan / Tata',
    w4_tn_lucastvs: 'Established EV/Auto Tier-1 (1961)',
    w4_ka_sankalp: 'Acquired · HCLTech',
    w4_ka_smartdv: 'Established VLSI IP Co (2007)',
    w4_ka_terminus: 'Established Analog/MS Silicon IP Co',
    w4_ka_s3v: 'Established MedTech Implant Co',
    w4_ts_bharatbiotech: 'Established Vaccine Leader (1996)',
    w4_ts_biologicale: 'Established Vaccine Co (1953)',
    w4_ts_aragen: 'PE-Backed CRDMO',
    w4_ts_shantha: 'Established Biologics/Vaccine Co',
    w4_ts_tasl: 'Corporate Subsidiary · Tata Sons',
    w4_ts_ecil: 'Central PSU · Dept of Atomic Energy',
    w4_kl_keltron: 'State PSU · Govt of Kerala',
    w4_kl_sfotech: 'Established ESDM Leader · NeST',
    w4_kl_brahmos: 'Strategic Defence JV / PSU',
    w4_kl_hll: 'Central PSU · MoHFW',
    w4_ap_hsl: 'Defence PSU · MoD',

    // Wave 5 Tier-2 / Tier-3 Companies
    w5_tn_bhel_trichy: 'Public PSU (NSE: BHEL)',
    w5_tn_tataelectronics: 'Corporate Subsidiary · Tata Sons',
    w5_tn_tvsmotor: 'Public (NSE: TVSMOTOR)',
    w5_tn_salemaeropark: 'Established Aerospace Mfg Co',
    w5_ka_aequs: 'Established Aero SEZ Prime (2006)',
    w5_ka_karmic: 'Established VLSI Design Co',
    w5_ap_dixon_tpt: 'Public (NSE: DIXON)',

    // Wave 6 Established Deep-Tech Companies (33 — ModelNova stays 'startup')
    w6_tn_embedur: 'Established Embedded/Edge AI Co (2004)',
    w6_tn_econ: 'Established Embedded Vision OEM (2003)',
    w6_tn_jasmin: 'Established Embedded Audio/Auto Co (1998)',
    w6_tn_mbit: 'Established Fabless 4G/5G SoC Co (2007)',
    w6_tn_zilogic: 'Established Embedded Linux Co (2007)',
    w6_tn_visteon: 'Global Automotive R&D (NASDAQ: VC)',
    w6_tn_valeo: 'Global Automotive R&D (EPA: FR)',
    w6_tn_avalon: 'Public (Listed · NSE: AVALON)',
    w6_tn_vvdn_pollachi: 'Established Product Eng/ODM (2007)',
    w6_tn_caliber: 'Established Semiconductor Firm (2000)',
    w6_tn_pricol: 'Public (Listed · NSE: PRICOLLTD)',
    w6_tn_salzer: 'Public (Listed · NSE: SALZERELEC)',
    w6_tn_ledl: 'Established Motor OEM (1983)',
    w6_ka_mistral: 'Acquired · AXISCADES (Est. 1997)',
    w6_ka_tataelxsi: 'Public · Tata Group (NSE: TATAELXSI)',
    w6_ka_sasken: 'Public (Listed · NSE: SASKEN)',
    w6_ka_iwave: 'Established Embedded SoM Co (1999)',
    w6_ka_pathpartner: 'Acquired · KPIT Group (Est. 2006)',
    w6_ka_mirafra: 'Established Silicon Services Co (2004)',
    w6_ka_axiscades: 'Public (Listed · NSE: AXISCADES)',
    w6_ka_dynamatic: 'Public (Listed · NSE: DYNAMATECH)',
    w6_ka_dcx: 'Public (Listed · NSE: DCXINDIA)',
    w6_ka_sika: 'Public (Listed · BSE: SIKA)',
    w6_ka_rangsons: 'Established Aerospace Tier-1 (2011)',
    w6_ka_continental: 'Global Auto R&D (XETRA: CON)',
    w6_kl_ignitarium: 'Established Silicon/AI Firm (2012)',
    w6_kl_oen: 'Established Electromechanical Co (1968)',
    w6_kl_vssc: 'Central Govt Space Centre · ISRO (1963)',
    w6_ts_medha: 'Established Rail/EV Electronics (1984)',
    w6_ts_kernex: 'Public (Listed · NSE: KERNEX)',
    w6_ts_cyient: 'Public (Listed · NSE: CYIENT)',
    w6_ts_bhel_hyd: 'Maharatna PSU (NSE: BHEL)',
    w6_ap_sdsc: 'Central Govt Spaceport · ISRO (1971)',

    // Wave 7 Vijayawada (AP) Established Companies (3 — others stay 'startup')
    w7_ap_efftronics: 'Established Railway IIoT Leader (1985)',
    w7_ap_raps: 'Established Aero/Defence MSME (2019)',
    w7_ap_aslprecision: 'Established Space Supplier (2004)',
  };

  window.DEEPTECH_COMPANY_IDS = COMPANY_IDS;

  // Ensure Bhimavaram (Andhra Pradesh — AquaExchange) is present so city counts sum to 14/14
  if (Array.isArray(window.TN_CITIES) && !window.TN_CITIES.some((c) => c.id === 'Bhimavaram')) {
    window.TN_CITIES.push({
      id: 'Bhimavaram',
      label: 'Bhimavaram',
      lat: 16.5449,
      lng: 81.5212,
      zoom: 12,
    });
  }

  // Classify all 226 canonical entries cleanly
  const canonicalIds = new Set();
  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS.forEach((s) => {
      canonicalIds.add(s.id);
      if (COMPANY_IDS[s.id]) {
        s.entityType = 'company';
        s.entityLabel = COMPANY_IDS[s.id];
      } else {
        s.entityType = 'startup';
        s.entityLabel = 'Deep-Tech Startup';
      }
    });
  }

  // Scrub stale localStorage cache entries (non-canonical & non-custom) and sync entityType/state
  try {
    const key = 'south_india_deeptech_v6';
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const freshMap = Object.fromEntries((window.TN_INITIAL_STARTUPS || []).map((s) => [s.id, s]));
        const cleaned = [];
        const seen = new Set();
        for (const item of parsed) {
          if (!item || !item.id || seen.has(item.id)) continue;
          if (String(item.id).startsWith('custom_')) {
            cleaned.push({ ...item, entityType: item.entityType || 'startup' });
            seen.add(item.id);
          } else if (freshMap[item.id]) {
            const f = freshMap[item.id];
            cleaned.push({
              ...item,
              state: f.state,
              city: f.city,
              lat: f.lat,
              lng: f.lng,
              entityType: f.entityType,
              entityLabel: f.entityLabel,
            });
            seen.add(item.id);
          }
        }
        // Append any newly added canonical records missing from cache
        (window.TN_INITIAL_STARTUPS || []).forEach((f) => {
          if (!seen.has(f.id)) cleaned.push(f);
        });
        localStorage.setItem(key, JSON.stringify(cleaned));
      }
    }
  } catch (_) {}
})();

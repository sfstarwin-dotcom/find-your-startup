/* ==========================================================================
   Verified Government Funding, Grants & PSU Ownership — Find Your Startup
   Populated strictly from verified schemes, funds & PSU ownership already
   documented in the dataset (zero fabricated grants or agencies).
   ========================================================================== */
(function () {
  const GOVT_FUNDING = {
    // ================= TAMIL NADU — STARTUPS & GRANTS =================
    ather: {
      type: 'Mixed Govt',
      badge: 'Govt Backed',
      agencies: ['NIIF (National Investment & Infrastructure Fund)'],
      details: 'Backed by India’s sovereign-linked National Investment and Infrastructure Fund (NIIF) alongside private investors; now publicly listed.',
    },
    agnikul: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['TIDCO', 'TDB (DST)'],
      details: 'Backed by Tamil Nadu Industrial Development Corporation (TIDCO) and Technology Development Board (TDB, DST) alongside venture investors.',
    },
    raptee: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['TDB (DST)'],
      details: 'Backed by the Technology Development Board (TDB, Dept. of Science & Technology) alongside Series A venture investors.',
    },
    mindgrove: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['IITM Pravartak (NM-ICPS / DST)', 'IITMIC'],
      details: 'Backed by IITM Pravartak Technologies Foundation (DST NM-ICPS) and IIT Madras Incubation Cell alongside Peak XV & Speciale Invest.',
    },
    orbitaid: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund (TANSIM / StartupTN)'],
      details: 'Awarded ₹50L grant under the Tamil Nadu Space Tech Fund (StartupTN / TANSIM) alongside Unicorn India Ventures.',
    },
    hathor: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund (StartupTN)', 'IITM Unicorn Frontier Fund I'],
      details: 'Received ₹50L grant support from Tamil Nadu Space Tech Fund plus IITM Unicorn Frontier Fund I.',
    },
    unibose: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['StartupTN (Govt of TN)'],
      details: 'Backed by StartupTN (Government of Tamil Nadu) alongside O2 Angels Network & IN44 Capital.',
    },
    teralumen: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['BIRAC BIG (DBT)', 'StartupTN', 'EDII-TN'],
      details: 'Grant-funded by BIRAC Biotechnology Ignition Grant (DBT), StartupTN, and EDII-TN.',
    },
    torus: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['TNESSF (TNIFMC / Govt of TN)', 'SINE IIT Bombay'],
      details: 'Backed by Tamil Nadu Emerging Sector Seed Fund (TNESSF, managed by TNIFMC) and SINE IIT Bombay.',
    },
    dreamaero: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund (StartupTN)'],
      details: 'Recipient of the Tamil Nadu Space Tech Fund (StartupTN) and deep-tech seed grants.',
    },
    ceratattva: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['StartupTN Grants'],
      details: 'Received StartupTN government grant support alongside Campus Angels Network & Forge.',
    },
    scrapify: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['StartupTN Ecosystem'],
      details: 'Pre-seed incubated grant recipient within the StartupTN (Govt of TN) ecosystem.',
    },
    othisis: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund (StartupTN / TIDCO)'],
      details: 'Recipient of Tamil Nadu Space Tech Fund (StartupTN / TIDCO, up to ₹50L ceiling).',
    },
    spaceman: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund (StartupTN / TIDCO)'],
      details: 'Awarded Tamil Nadu Space Tech Fund (StartupTN / TIDCO) & deep-tech seed grant.',
    },
    tospace: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TANSEED 8.0 (StartupTN)'],
      details: 'Awarded StartupTN TANSEED 8.0 grant (Govt of Tamil Nadu, up to ₹15L ceiling).',
    },
    akshath: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund', 'SISFS (Startup India Seed Fund)'],
      details: 'Funded by both the Tamil Nadu Space Tech Fund and DPIIT Startup India Seed Fund Scheme (SISFS).',
    },
    tactovision: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TANSEED 8.0 (StartupTN)'],
      details: 'Awarded StartupTN TANSEED 8.0 grant (Govt of Tamil Nadu, up to ₹15L ceiling).',
    },
    drobots: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TANSEED 8.0 (StartupTN)'],
      details: 'Awarded StartupTN TANSEED 8.0 grant (Govt of Tamil Nadu, up to ₹15L ceiling).',
    },
    prayogik: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund (StartupTN / TIDCO)'],
      details: 'Awarded Tamil Nadu Space Tech Fund grant (StartupTN / TIDCO, up to ₹50L ceiling).',
    },
    tn2_vividobots: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['SISFS (Startup India)', 'NIDHI-SSS (DST)'],
      details: 'Received Startup India Seed Fund (SISFS via Sathyabama TBI) and DST NIDHI-SSS grant support.',
    },
    tn2_dextroware: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['StartupTN Grants'],
      details: 'Received StartupTN government grant support alongside Social Alpha.',
    },
    tn4_vyoma: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['TANSEED (StartupTN)', 'IITM Pravartak (DST)'],
      details: 'Grant-funded by StartupTN TANSEED and IITM Pravartak Technologies Foundation.',
    },
    tn4_shakra: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['IITM Pravartak (NM-ICPS / DST)'],
      details: 'Incubated and supported by IITM Pravartak Technologies Foundation (DST NM-ICPS).',
    },
    tn4_taara: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['NM-ICPS (DST)', 'IITM Pravartak'],
      details: 'Backed by DST NM-ICPS deep-tech grants and IITM Pravartak Technologies Foundation.',
    },
    tn4_triolt: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['SIDBI'],
      details: 'Backed by SIDBI alongside IITM Unicorn Frontier Fund-I & Campus Angels Network.',
    },
    tn4_acrofluidic: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['StartupTN', 'iTNT Hub (Govt of TN)'],
      details: 'Received ₹16L+ pre-seed/seed grant support via StartupTN and iTNT Hub.',
    },
    tn4_merkel: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['BIPP / SBIRI (BIRAC / DBT)', 'IITMIC'],
      details: 'Grant-backed via BIRAC BIPP & SBIRI biotech/medtech schemes and IIT Madras Incubation Cell.',
    },
    w5_tn_bhel_trichy: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Public Sector Undertaking (NSE: BHEL)'],
      details: 'Central Public Sector Undertaking (Ministry of Heavy Industries) — major power & industrial engineering complex in Trichy.',
    },

    // ================= KARNATAKA — STARTUPS & PSUs =================
    ka_digantara: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['ISRO Grant', 'SIDBI'],
      details: 'Backed by ISRO grant support and SIDBI alongside Peak XV, 360 ONE Asset & Kalaari Capital.',
    },
    ka_qnulabs: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['National Quantum Mission (NQM / DST)'],
      details: 'Selected & funded under India’s National Quantum Mission (DST) alongside Speciale Invest & Sony Innovation Fund.',
    },
    ka_qpiai: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['SIDBI Venture Capital'],
      details: 'Backed by SIDBI Venture Capital alongside Avataar Ventures & YourNest.',
    },
    ka_satsure: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['Antariksh VC Fund (IN-SPACe / SIDBI)'],
      details: 'Backed by the Government of India’s IN-SPACe / SIDBI Antariksh Venture Capital Fund.',
    },
    ka_bugworks: {
      type: 'International Grant',
      badge: 'Govt Grant',
      agencies: ['CARB-X', 'US DTRA'],
      details: 'Recipient of international public-health & biodefence grants from CARB-X and US DTRA alongside Series B VCs.',
    },
    ka2_tonbo: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['iDEX (MoD)', 'Exim Bank'],
      details: 'iDEX defence innovation programme winner (Ministry of Defence) and backed by Exim Bank alongside institutional VCs.',
    },
    ka2_aereo: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['KITVEN (Govt of Karnataka)'],
      details: 'Backed by KITVEN (Karnataka Information Technology Venture Capital Fund) alongside Series B investors.',
    },
    ka2_astrome: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['TDB (DST, Govt of India)'],
      details: 'Backed by the Technology Development Board (TDB, DST) alongside Series A venture investors.',
    },
    ka2_fermionic: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['MeitY DLI Scheme'],
      details: 'Supported under MeitY’s Design Linked Incentive (DLI) semiconductor scheme.',
    },
    ka3_calligo: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['Deep-Tech Government Grants'],
      details: 'Seed-funded with deep-tech government R&D grants.',
    },
    ka4_pandorum: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['BIRAC (DBT)'],
      details: 'Grant-supported by BIRAC (Department of Biotechnology) alongside Series B venture investors.',
    },
    ka4_sigtuple: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['SIDBI Venture Capital'],
      details: 'Backed by SIDBI Venture Capital alongside Accel, Endiya & Chiratae Ventures.',
    },
    ka4_niral: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['ARTPARK (IISc / DST)'],
      details: 'Seed-supported via ARTPARK (AI & Robotics Technology Park, IISc Bengaluru, DST NM-ICPS).',
    },
    w4_ka_aindra: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['Government Grant Funded'],
      details: 'Seed and grant-funded deep-tech MedTech / pathology startup.',
    },
    w4_ka_bel: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Defence PSU (MoD · NSE: BEL)'],
      details: 'Navratna Defence Public Sector Undertaking under Ministry of Defence building radars, avionics, EW & tactical comms.',
    },
    w4_ka_hal: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Defence PSU (MoD · NSE: HAL)'],
      details: 'Maharatna Defence Public Sector Undertaking under Ministry of Defence manufacturing aircraft, helicopters & engines.',
    },
    w4_ka_beml: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Defence PSU (MoD · NSE: BEML)'],
      details: 'Public Sector Undertaking under Ministry of Defence building heavy defence mobility, rail & metro systems.',
    },

    // ================= TELANGANA — STARTUPS & PSUs =================
    ts_dhruvaspace: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['Antariksh VC Fund (IN-SPACe / SIDBI)'],
      details: '₹60 Cr+ backed by the Government of India’s IN-SPACe / SIDBI Antariksh Venture Capital Fund alongside Blume & IAN.',
    },
    ts_eonspace: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['iDEX (MoD)'],
      details: 'Winner of iDEX (Innovations for Defence Excellence, Ministry of Defence) grant funding.',
    },
    ts4_silizium: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['DoT TTDF Grant', 'MeitY C2S'],
      details: 'Awarded ₹7.59 Cr+ under DoT Telecom Technology Development Fund (TTDF) and MeitY Chips to Startup (C2S).',
    },
    ts4_unistring: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['iDEX Ecosystem (MoD)'],
      details: 'Established defence electronics firm participating in India’s iDEX defence innovation ecosystem.',
    },
    w4_ts_bdl: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Defence PSU (MoD · NSE: BDL)'],
      details: 'Defence Public Sector Undertaking under Ministry of Defence manufacturing missiles & guided weapon systems.',
    },
    w4_ts_midhani: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Defence PSU (MoD · NSE: MIDHANI)'],
      details: 'Mini-Ratna PSU under Ministry of Defence producing superalloys, titanium & aerospace special steels.',
    },
    w4_ts_ecil: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Central PSU (Dept. of Atomic Energy)'],
      details: 'Electronics Corporation of India Limited — Central PSU under DAE for strategic electronics, nuclear & defence systems.',
    },
    w6_ts_bhel_hyd: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Maharatna Central PSU (MoHI · NSE: BHEL)'],
      details: 'BHEL Ramachandrapuram (Hyderabad) — heavy electricals, gas turbines, compressors & power-electronics engineering unit.',
    },
    w6_kl_vssc: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['ISRO / Department of Space (Govt of India)'],
      details: 'Vikram Sarabhai Space Centre (Thumba, Thiruvananthapuram) — ISRO’s lead centre for PSLV, GSLV, LVM3 & Gaganyaan launch vehicles.',
    },
    w6_ap_sdsc: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['ISRO / Department of Space (Govt of India)'],
      details: 'Satish Dhawan Space Centre SHAR (Sriharikota, AP) — India’s orbital spaceport for rocket integration, solid propulsion & telemetry.',
    },

    // ================= KERALA — STARTUPS & PSUs =================
    kl_netrasemi: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['MeitY DLI / C2S Schemes'],
      details: 'Supported under MeitY’s Design Linked Incentive (DLI) & Chips to Startup (C2S) semiconductor programmes.',
    },
    kl_eyerov: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['iDEX (MoD)', 'NIDHI Seed (DST)', 'KSUM'],
      details: 'Backed by Ministry of Defence iDEX, DST NIDHI Seed (Venture Center), Kerala Startup Mission (KSUM) & Maker Village.',
    },
    kl_sastra: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['KSUM (Govt of Kerala)'],
      details: 'Grant-supported by Kerala Startup Mission (KSUM) & AIC-IIITH.',
    },
    kl_fuselage: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['KSUM (Govt of Kerala)', 'IIMK LIVE'],
      details: 'Grant-backed by Kerala Startup Mission (KSUM) and IIM Kozhikode LIVE.',
    },
    kl_astrek: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['KSUM (Govt of Kerala)'],
      details: 'Recipient of Kerala Startup Mission (KSUM) deep-tech innovation grants.',
    },
    kl_intercosmos: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['TN Space Tech Fund'],
      details: 'Backed by the Tamil Nadu Space Tech Fund alongside IAN Angel Fund.',
    },
    kl4_sascan: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['BIRAC (DBT)', 'SCTIMST-TIMed'],
      details: 'Grant-backed by BIRAC (DBT) and SCTIMST-TIMed alongside Unicorn India Ventures.',
    },
    kl4_xboson: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['KSUM', 'Maker Village', 'IN-SPACe Ecosystem'],
      details: 'Incubated & supported via KSUM, Maker Village Kochi, and IN-SPACe ecosystem.',
    },
    w4_kl_keltron: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['State PSU (Govt of Kerala)'],
      details: 'Kerala State Electronics Development Corporation — strategic electronics, radar, sonar & power systems PSU.',
    },
    w4_kl_cochinshipyard: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Central PSU (MoPSW · NSE: COCHINSHIP)'],
      details: 'Public Sector Undertaking under Ministry of Ports, Shipping & Waterways building naval & autonomous vessels.',
    },
    w4_kl_brahmos: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Strategic Defence JV / PSU (BATL)'],
      details: 'BrahMos Aerospace Thiruvananthapuram Limited — strategic defence manufacturing JV/PSU.',
    },
    w4_kl_hll: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Central PSU (MoHFW)'],
      details: 'HLL Lifecare Limited — Central PSU under Ministry of Health & Family Welfare (diagnostics & medical devices).',
    },
    w5_kl_nawe: {
      type: 'State Scheme',
      badge: 'Govt Funded',
      agencies: ['KSUM (Govt of Kerala)', 'NITC TBI'],
      details: 'Supported by Kerala Startup Mission (KSUM) and NIT Calicut TBI.',
    },

    // ================= ANDHRA PRADESH — STARTUPS & PSUs =================
    ap_saif: {
      type: 'Central Scheme',
      badge: 'Govt Funded',
      agencies: ['iDEX (MoD / Indian Navy)'],
      details: 'Winner of iDEX / Indian Navy defence innovation grant.',
    },
    ap4_griva: {
      type: 'Mixed Govt',
      badge: 'Govt Funded',
      agencies: ['TDB-DST', 'AIC-AMTZ MediValley'],
      details: 'Backed by Technology Development Board (TDB-DST) and AIC-AMTZ MediValley.',
    },
    w4_ap_hsl: {
      type: 'PSU',
      badge: 'Govt PSU',
      agencies: ['Defence PSU (MoD)'],
      details: 'Hindustan Shipyard Limited — Defence Public Sector Undertaking under Ministry of Defence.',
    },
  };

  window.GOVT_FUNDING_MAP = GOVT_FUNDING;

  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS.forEach((s) => {
      const info = GOVT_FUNDING[s.id];
      if (info) {
        s.govtFunded = true;
        s.govtInfo = info;
      }
    });
  }

  try {
    const key = 'south_india_deeptech_v6';
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        let changed = false;
        parsed.forEach((s) => {
          if (!s) return;
          const info = GOVT_FUNDING[s.id] || null;
          if (info && (!s.govtFunded || s.govtInfo?.badge !== info.badge)) {
            s.govtFunded = true;
            s.govtInfo = info;
            changed = true;
          }
        });
        if (changed) localStorage.setItem(key, JSON.stringify(parsed));
      }
    }
  } catch (_) {}
})();

/* ==========================================================================
   Verified FY25 Disclosed Profitability (Annual Consolidated Net Profit / PAT)
   - Only publicly reported FY25 (2024–25) figures verified from exchange
     filings, annual reports & credible financial summaries are included.
   - Zero guessed or estimated profit figures for private/non-disclosing firms;
     all unlisted startups/companies not listed here remain "Not disclosed / Unverified".
   - Group/plant entries (BHEL Trichy, BHEL Hyd, Dixon Tirupati, VVDN Pollachi)
     explicitly note that the figure belongs to the parent consolidated entity.
   ========================================================================== */
(function () {
  const PROFIT_MAP = {
    // === Profitable — ₹1,000 Cr+ PAT (FY25) ===
    w4_ka_hal: { status: 'profitable', patCr: 8364.13, fy: 'FY25', source: 'HAL FY25 consolidated results (Groww / filings)' },
    w4_ka_bel: { status: 'profitable', patCr: 5288.25, fy: 'FY25', source: 'BEL FY25 consolidated results (Sarkaritel / filings)' },
    w5_tn_tvsmotor: { status: 'profitable', patCr: 2711, fy: 'FY25', source: 'TVS Motor FY25 consolidated results (ET)' },
    w4_ts_divis: { status: 'profitable', patCr: 2209, fy: 'FY25', source: 'Divi\'s Labs FY25 annual results (divislabs.com)' },
    w5_ap_dixon_tpt: { status: 'profitable', patCr: 1233, fy: 'FY25', scope: 'Parent entity (Dixon Technologies consolidated)', source: 'Dixon FY25 annual report (dixoninfo.com)' },
    w4_ka_biocon: { status: 'profitable', patCr: 1013.3, fy: 'FY25', source: 'Biocon FY25 consolidated PAT attributable (biocon.com)' },

    // === Profitable — ₹250 Cr – ₹1,000 Cr PAT (FY25) ===
    w4_ts_premierenergies: { status: 'profitable', patCr: 937.13, fy: 'FY25', source: 'Premier Energies FY25 consolidated results' },
    w4_ts_amararaja: { status: 'profitable', patCr: 896, fy: 'FY25', source: 'Amara Raja FY25 consolidated results' },
    w4_kl_cochinshipyard: { status: 'profitable', patCr: 827.33, fy: 'FY25', source: 'Cochin Shipyard FY25 consolidated results' },
    w6_ka_tataelxsi: { status: 'profitable', patCr: 784.9, fy: 'FY25', source: 'Tata Elxsi FY25 consolidated annual results' },
    w4_ts_gland: { status: 'profitable', patCr: 698.5, fy: 'FY25', source: 'Gland Pharma FY25 consolidated results (glandpharma.com)' },
    w6_ts_cyient: { status: 'profitable', patCr: 622, fy: 'FY25', source: 'Cyient FY25 consolidated results (cyient.com)' },
    w4_ts_bdl: { status: 'profitable', patCr: 549.65, fy: 'FY25', source: 'Bharat Dynamics FY25 filings' },
    w5_tn_bhel_trichy: { status: 'profitable', patCr: 533.9, fy: 'FY25', scope: 'Parent entity (BHEL consolidated)', source: 'BHEL FY25 consolidated results' },
    w6_ts_bhel_hyd: { status: 'profitable', patCr: 533.9, fy: 'FY25', scope: 'Parent entity (BHEL consolidated)', source: 'BHEL FY25 consolidated results' },
    w4_ka_tejas: { status: 'profitable', patCr: 447, fy: 'FY25', source: 'Tejas Networks FY25 annual report (tejasnetworks.com)' },
    w4_ts_laurus: { status: 'profitable', patCr: 358, fy: 'FY25', source: 'Laurus Labs FY25 consolidated results' },
    w4_ka_kaynes: { status: 'profitable', patCr: 293.43, fy: 'FY25', source: 'Kaynes Technology FY25 consolidated results' },
    w4_tn_cumi: { status: 'profitable', patCr: 293, fy: 'FY25', source: 'Carborundum Universal FY25 consolidated (murugappa.com)' },
    w4_ka_beml: { status: 'profitable', patCr: 292.52, fy: 'FY25', source: 'BEML FY25 audited consolidated results (Quartr / exchanges)' },
    ts_zen: { status: 'profitable', patCr: 280, fy: 'FY25', source: 'Zen Technologies FY25 consolidated results' },
    ts_hbl: { status: 'profitable', patCr: 267, fy: 'FY25', source: 'HBL Engineering FY25 consolidated results (hbl.in)' },

    // === Profitable — ₹50 Cr – ₹250 Cr PAT (FY25) ===
    w4_tn_lmw: { status: 'profitable', patCr: 238.24, fy: 'FY25', source: 'LMW FY25 consolidated results (Trendlyne)' },
    datapatterns: { status: 'profitable', patCr: 221.81, fy: 'FY25', source: 'Data Patterns FY25 consolidated results (Finology)' },
    w4_tn_syrmasgs: { status: 'profitable', patCr: 184, fy: 'FY25', source: 'Syrma SGS FY25 consolidated results (Screener)' },
    ts4_olectra: { status: 'profitable', patCr: 180, fy: 'FY25', source: 'Olectra Greentech FY25 consolidated results (Screener)' },
    w6_tn_pricol: { status: 'profitable', patCr: 167.03, fy: 'FY25', source: 'Pricol FY25 consolidated results (Trendlyne)' },
    ts4_astramwp: { status: 'profitable', patCr: 153.51, fy: 'FY25', source: 'Astra Microwave FY25 consolidated (astramwp.com)' },
    w4_ts_midhani: { status: 'profitable', patCr: 130.79, fy: 'FY25', source: 'MIDHANI FY25 annual filings (BSE)' },
    w6_ka_axiscades: { status: 'profitable', patCr: 75.28, fy: 'FY25', source: 'AXISCADES FY25 consolidated results (CARE Ratings)' },
    w4_ts_cyientdlm: { status: 'profitable', patCr: 68.08, fy: 'FY25', source: 'Cyient DLM FY25 consolidated results (cyient.com)' },
    w6_tn_avalon: { status: 'profitable', patCr: 63.4, fy: 'FY25', source: 'Avalon Technologies FY25 consolidated results' },
    w6_tn_salzer: { status: 'profitable', patCr: 62.26, fy: 'FY25', source: 'Salzer Electronics FY25 consolidated (ICICI Direct)' },
    ap4_avantel: { status: 'profitable', patCr: 59.92, fy: 'FY25', source: 'Avantel FY25 annual filing (BSE)' },
    ts2_apollomicro: { status: 'profitable', patCr: 56.36, fy: 'FY25', source: 'Apollo Micro Systems FY25 consolidated results' },
    ts4_mtar: { status: 'profitable', patCr: 53.0, fy: 'FY25', source: 'MTAR Technologies FY25 consolidated results (approx. ₹52.9–53.4 Cr)' },
    w6_ka_sasken: { status: 'profitable', patCr: 50.51, fy: 'FY25', source: 'Sasken Technologies FY25 consolidated (ICICI Direct)' },
    w6_ts_kernex: { status: 'profitable', patCr: 50.0, fy: 'FY25', source: 'Kernex Microsystems FY25 consolidated results' },

    // === Profitable — ₹1 Cr – ₹50 Cr PAT (FY25) ===
    w6_ka_dcx: { status: 'profitable', patCr: 38.88, fy: 'FY25', source: 'DCX Systems FY25 consolidated (dcxindia.com)' },
    w6_tn_vvdn_pollachi: { status: 'profitable', patCr: 36.9, fy: 'FY25', scope: 'Parent entity (VVDN Technologies consolidated; reported ₹36.9–38.6 Cr)', source: 'VVDN FY25 reported consolidated summary' },
    ts_moschip: { status: 'profitable', patCr: 33.5, fy: 'FY25', source: 'MosChip Technologies FY25 consolidated (approx. ₹33.5–35.2 Cr)' },
    w6_ka_dynamatic: { status: 'profitable', patCr: 32.41, fy: 'FY25', source: 'Dynamatic Technologies FY25 consolidated (NSE)' },
    w6_tn_econ: { status: 'profitable', patCr: 31.6, fy: 'FY25', source: 'e-con Systems FY25 reported PAT (approx. ₹31.6–32.1 Cr; Inc42)' },
    w6_ka_sika: { status: 'profitable', patCr: 26.22, fy: 'FY25', source: 'Sika Interplant Systems FY25 consolidated results' },

    // === Disclosed Loss-Making (FY25) ===
    tn4_spel: { status: 'loss', patCr: -21.0, fy: 'FY25', source: 'SPEL Semiconductor FY25 results (Equitymaster)' },
    w4_ka_centum: { status: 'loss', patCr: -51.8, fy: 'FY25', source: 'Centum Electronics FY25 consolidated results' },
    sm_ideaforge_blr: { status: 'loss', patCr: -62.0, fy: 'FY25', source: 'ideaForge FY25 consolidated results (approx. ₹-61.9 to -62 Cr)' },
    ather: { status: 'loss', patCr: -812.3, fy: 'FY25', source: 'Ather Energy FY25 consolidated results (Autocar Pro)' },
    w4_ka_olaelectric: { status: 'loss', patCr: -2276.0, fy: 'FY25', source: 'Ola Electric FY25 consolidated results (Autocar Pro)' },
  };

  // Firmware / Embedded / Low-level hardware-software detection (from org's own fields)
  const FIRMWARE_RX = /\b(firmware|embedded|rtos|freertos|zephyr|stm32|esp32|microcontroller|mcu|bsp|device driver|drivers|bootloader|bare[- ]?metal|autosar|linux kernel|can\s*\/\s*uds|jtag|spi|i2c|uart|risc-v|fpga|verilog|vhdl|bms|avionics|flight software|soc integration)\b/i;

  window.PROFITABILITY_MAP = PROFIT_MAP;
  window.isFirmwareOrg = function (s) {
    if (!s) return false;
    const blob = [
      s.roles || '',
      Array.isArray(s.skills) ? s.skills.join(' ') : '',
      s.newTech || '',
      s.product || '',
      s.tagline || '',
    ].join(' ');
    return FIRMWARE_RX.test(blob);
  };

  window.getProfitBucket = function (s) {
    const rec = s && PROFIT_MAP[s.id];
    if (!rec) return 'unverified';
    if (rec.status === 'loss' || rec.patCr < 0) return 'loss';
    if (rec.patCr >= 1000) return '1000_plus';
    if (rec.patCr >= 250) return '250_1000';
    if (rec.patCr >= 50) return '50_250';
    return '1_50';
  };

  window.formatPatCr = function (patCr) {
    const n = Number(patCr);
    if (!Number.isFinite(n)) return '—';
    const abs = Math.abs(n);
    const fmt = abs >= 100 ? abs.toLocaleString('en-IN', { maximumFractionDigits: 1 }) : abs.toLocaleString('en-IN', { maximumFractionDigits: 2 });
    return `${n < 0 ? '-' : ''}₹${fmt} Cr`;
  };

  // Attach flags onto loaded records immediately
  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS.forEach((s) => {
      if (PROFIT_MAP[s.id]) s.profitInfo = PROFIT_MAP[s.id];
      s.hasFirmwareWork = window.isFirmwareOrg(s);
    });
  }
})();

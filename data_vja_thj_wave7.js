/* ==========================================================================
   Verified Vijayawada (AP) & Thanjavur (TN) Deep-Tech Expansion — Wave 7 (+10)
   Adds verified deep-tech startups & established companies in:
     - Vijayawada / Amaravati / Mangalagiri / Gannavaram / Kondapalli (AP, +6)
     - Thanjavur / SASTRA FIRST & ABLEST TBI (TN, +4)
   Zero fabricated founding years, emails, or URLs.
   Total dataset: 340 + 10 = 350 pure deep-tech entries across South India.
   ========================================================================== */
(function () {
  const WAVE7 = [
    // ==================== VIJAYAWADA / AMARAVATI CORRIDOR, AP (+6) ====================
    {
      id: 'w7_ap_efftronics',
      name: 'Efftronics Systems',
      state: 'Andhra Pradesh',
      city: 'Vijayawada',
      area: 'Plot 4, IT Park, Auto Nagar, Mangalagiri, Vijayawada',
      exactLocation: true,
      sector: 'iiot',
      stage: 'Bootstrapped',
      fundingTotal: 'Established IIoT Leader · Est. 1985',
      tier: 'Tier A',
      lat: 16.4335,
      lng: 80.5624,
      founded: 1985,
      ceo: 'Rama Krishna Dasari',
      investors: 'Private / Self-funded (IIT Madras Alumnus Founded)',
      tagline: 'End-to-end industrial IoT & railway signalling electronics leader (Est. 1985) connecting millions of Indian Railways assets for predictive maintenance.',
      product: 'Railway data loggers, digital block systems, predictive IIoT & smart-city telemetry',
      clients: 'Indian Railways, smart-city utilities & industrial infrastructure operators',
      roles: 'Embedded Firmware (C/C++), Hardware/PCB Design, IIoT/Telemetry, Mechanical, QA Test',
      skills: ['Embedded C', 'Indian Railways IoT', 'Telemetry', 'PCB Design', 'Predictive Analytics'],
      website: 'https://www.efftronics.com',
      careers: 'https://www.efftronics.com/careers',
      applyEmail: 'hr@efftronics.com',
      applyEmailKind: 'Careers / HR',
      officialDomain: 'efftronics.com',
      hiringChannel: 'hr@efftronics.com / efftronics.com/careers',
      hiringVerified: true,
      source: 'efftronics.com (IT Park, Mangalagiri, Vijayawada)',
      newTech: 'Massive-scale railway signalling telemetry & edge-based predictive asset diagnostics',
    },
    {
      id: 'w7_ap_raps',
      name: "Ramesh's Aerospace Products & Services (RAPS)",
      state: 'Andhra Pradesh',
      city: 'Vijayawada',
      area: 'Veerapanenigudem, Gannavaram Mandal, Vijayawada',
      exactLocation: true,
      sector: 'defence',
      stage: 'Bootstrapped',
      fundingTotal: 'Established Aero/Defence MSME · Est. 2019',
      tier: 'Tier A',
      lat: 16.5678,
      lng: 80.8342,
      founded: 2019,
      ceo: 'A. Ramesh Babu',
      investors: 'Private / Self-funded (ISRO & DRDO Tier-2 Supplier)',
      tagline: 'Composite flight-hardware manufacturer near Gannavaram supplying rocket motor casings, missile nozzles & thermal insulation to ISRO, DRDO & BrahMos.',
      product: 'Carbon/Kevlar rocket motor casings, missile nozzles, canisters & jet deflectors',
      clients: 'ISRO, DRDO, BrahMos Aerospace & Bharat Dynamics Limited (BDL)',
      roles: 'Composites Manufacturing, Aerospace Process Eng, Thermal Materials, NDT / Quality',
      skills: ['Composite Structures', 'Carbon / Kevlar', 'Thermal Insulation', 'Rocket Hardware', 'AS9100'],
      website: 'https://www.bharatspacemap.com',
      careers: 'https://www.bharatspacemap.com',
      applyEmail: 'admin@rameshs.ind.in',
      applyEmailKind: 'Official Contact',
      officialDomain: 'rameshs.ind.in',
      hiringChannel: 'admin@rameshs.ind.in (verified corporate filing)',
      hiringVerified: true,
      source: 'The Hindu / ZaubaCorp / BharatSpaceMap (Gannavaram, AP)',
      newTech: 'Indigenous carbon-fiber & Kevlar composite rocket casings and re-entry thermal shields',
    },
    {
      id: 'w7_ap_aslprecision',
      name: 'ASL Precision Aerospace Components',
      state: 'Andhra Pradesh',
      city: 'Vijayawada',
      area: 'Kondapalli Industrial Estate, Vijayawada',
      exactLocation: true,
      sector: 'spacetech',
      stage: 'Bootstrapped',
      fundingTotal: 'Established Space Supplier · Est. 2004',
      tier: 'Tier A',
      lat: 16.6209,
      lng: 80.5318,
      founded: 2004,
      ceo: '',
      investors: 'Private / Self-funded (Space Launch Hardware Supplier)',
      tagline: 'Precision machining specialist in Kondapalli Industrial Estate (Est. 2004) producing high-strength alloy components for launch vehicles & ground systems.',
      product: 'Launch-vehicle high-strength alloy bushings, pivot pins & spaceport ground hardware',
      clients: 'ISRO launch vehicle & spaceport ecosystem',
      roles: 'Precision CNC Machining, Aerospace Quality/Metrology, CAD/CAM, Metallurgy',
      skills: ['Precision Machining', 'Aerospace Alloys', 'CNC / CAM', 'Metrology', 'Quality Assurance'],
      website: 'https://www.bharatspacemap.com',
      careers: 'https://www.bharatspacemap.com',
      officialDomain: 'bharatspacemap.com',
      hiringChannel: 'Direct industrial estate inquiry (Kondapalli, Vijayawada)',
      hiringVerified: false,
      source: 'BharatSpaceMap (Kondapalli Industrial Estate, Vijayawada)',
      newTech: 'Tight-tolerance aerospace alloy fabrication for orbital launch-vehicle hardware',
    },
    {
      id: 'w7_ap_sytiqhubev',
      name: 'Sytiqhub EV Solutions',
      state: 'Andhra Pradesh',
      city: 'Vijayawada',
      area: 'Surampalli / Nunna, Vijayawada',
      exactLocation: false,
      sector: 'ev',
      stage: 'Bootstrapped',
      fundingTotal: 'Bootstrapped EV Battery Startup · Est. 2021',
      tier: 'Tier A',
      lat: 16.5992,
      lng: 80.6928,
      founded: 2021,
      ceo: '',
      investors: 'Bootstrapped / Private EV Startup',
      tagline: 'Vijayawada EV energy-storage startup manufacturing custom lithium-ion battery packs & BMS for electric 2W/3W, marine vessels, drones & defence.',
      product: 'Custom Li-ion battery packs, Battery Management Systems (BMS) & energy storage',
      clients: 'Electric mobility, marine, UAV/drone & industrial backup users',
      roles: 'BMS Firmware/Hardware, Battery Pack Mechanical, Thermal Testing, Power Electronics',
      skills: ['Li-Ion Battery Packs', 'BMS Design', 'Cell Testing', 'Thermal Mgmt', 'EV Power'],
      website: 'https://www.sytiqhubev.com',
      careers: 'https://www.sytiqhubev.com',
      officialDomain: 'sytiqhubev.com',
      hiringChannel: 'sytiqhubev.com (official website)',
      hiringVerified: true,
      source: 'sytiqhubev.com (Surampalli / Nunna, Vijayawada)',
      newTech: 'Application-specific Li-ion energy-storage packs for EV, marine & UAV payloads',
    },
    {
      id: 'w7_ap_qbitforce',
      name: 'Qbit Force Quantum',
      state: 'Andhra Pradesh',
      city: 'Vijayawada',
      area: '76-8-10/C, Bhavanipuram, Vijayawada Urban – 520012 (Amaravati Quantum Valley)',
      exactLocation: true,
      sector: 'ai',
      stage: 'Seed',
      fundingTotal: 'Early Deep-Tech · Est. 2025',
      tier: 'Tier A',
      lat: 16.5194,
      lng: 80.5836,
      founded: 2025,
      ceo: 'Dr. L. Venkata Subramaniam',
      investors: 'Private / Amaravati Quantum Valley Ecosystem',
      tagline: 'Full-stack superconducting quantum hardware startup led by ex-IBM Quantum India head building cryogen-free testbeds (Q-SHIVA) & control electronics.',
      product: 'Q-SHIVA cryogenic test platform, Q-CoRE readout/control electronics & Q-CODE stack',
      clients: 'Quantum research labs, universities & international quantum hardware teams',
      roles: 'Cryogenic Systems, RF/Microwave Control Electronics, FPGA/Firmware, Quantum Software',
      skills: ['Superconducting Qubits', 'Cryogenics (4K/mK)', 'RF Control Electronics', 'FPGA', 'Python'],
      website: 'https://qbitforcequantum.com',
      careers: 'https://qbitforcequantum.com',
      officialDomain: 'qbitforcequantum.com',
      hiringChannel: 'qbitforcequantum.com (official website)',
      hiringVerified: true,
      source: 'qbitforcequantum.com / The Hindu / Business Today (Gannavaram, AP)',
      newTech: 'Indigenous cryogen-free superconducting quantum testbeds & precision readout electronics',
    },
    {
      id: 'w7_ap_qubitech',
      name: 'Qubitech Smart Solutions',
      state: 'Andhra Pradesh',
      city: 'Vijayawada',
      area: 'Medha Towers, Gannavaram (AP lab) · Reg: Banjara Hills, Hyderabad – 500034',
      exactLocation: true,
      sector: 'ai',
      stage: 'Seed',
      fundingTotal: 'Early Deep-Tech · Est. 2024',
      tier: 'Tier A',
      lat: 16.5356,
      lng: 80.7918,
      founded: 2024,
      ceo: 'Prudhvi Pinnaka',
      investors: 'Private / Amaravati Quantum Valley Hub',
      tagline: 'Quantum hardware infrastructure startup operating the QU-414 facility (down to 20 mK) and exporting indigenous CryoLink DC cryogenic wire harnesses.',
      product: 'QU-414 millikelvin quantum characterization facility & CryoLink DC cryogenic harnesses',
      clients: 'Global superconducting quantum labs & deep-tech R&D institutes',
      roles: 'Cryogenic Hardware, RF/Signal-Chain Eng, Embedded Test, Quantum Lab Operations',
      skills: ['Cryogenic Wiring', 'Millikelvin Systems', 'Signal Chain', 'Hardware Test', 'Quantum Hardware'],
      website: 'https://qubitech.io',
      careers: 'https://qubitech.io',
      officialDomain: 'qubitech.io',
      hiringChannel: 'qubitech.io (official website)',
      hiringVerified: true,
      source: 'qubitech.io / The Hindu / AndhraStartup (Gannavaram, AP)',
      newTech: 'Sub-20 mK open-access superconducting qubit testing & export-grade cryogenic harnesses',
    },

    // ==================== THANJAVUR / SASTRA FIRST & ABLEST TBI, TN (+4) ====================
    {
      id: 'w7_tn_meevisai',
      name: 'Meevisai Technologies',
      state: 'Tamil Nadu',
      city: 'Thanjavur',
      area: 'Thiruvaiyaru, Thanjavur – 613003 (SASTRA University ecosystem)',
      exactLocation: false,
      sector: 'robotics',
      stage: 'Pre-Seed / Grant',
      fundingTotal: 'Digital India RISC-V Winner · Est. 2025',
      tier: 'Tier A',
      lat: 10.7285,
      lng: 79.0184,
      founded: 2025,
      ceo: 'Team Digital Dawgs (SASTRA Founders)',
      investors: 'Awarded at Digital India RISC-V Grand Challenge (MeitY / SEMICON India)',
      tagline: 'Deep-tech hardware startup out of SASTRA Thanjavur building autonomous water-surface cleaning robots powered by IIT Madras’s indigenous SHAKTI RISC-V processor.',
      product: 'Indigenous RISC-V powered autonomous water-surface cleaning & environmental robots',
      clients: 'Municipal water bodies, lakes & smart-environment agencies',
      roles: 'Embedded Firmware (RISC-V / SHAKTI), Robotics Hardware, Power/Sensors, Autonomy',
      skills: ['RISC-V / SHAKTI', 'Embedded C', 'Autonomous Boats', 'Sensors / Actuators', 'Edge Control'],
      website: 'https://www.sastratbi.in',
      careers: 'https://www.sastratbi.in',
      officialDomain: 'sastratbi.in',
      hiringChannel: 'SASTRA FIRST TBI ecosystem (Thanjavur)',
      hiringVerified: false,
      source: 'PIB India / Tracxn (SEMICON India RISC-V Grand Challenge 1st Prize)',
      newTech: 'Autonomous environmental robotics running on indigenous Indian SHAKTI RISC-V silicon',
    },
    {
      id: 'w7_tn_crobot',
      name: 'CROBOT Technologies',
      state: 'Tamil Nadu',
      city: 'Chennai',
      area: 'Valasaravakkam, Chennai – 600087 (prev. incubated SASTRA TBI)',
      exactLocation: true,
      sector: 'robotics',
      stage: 'Seed',
      fundingTotal: 'SASTRA TBI Incubated · Est. 2021',
      tier: 'Tier A',
      lat: 13.0405,
      lng: 80.1778,
      founded: 2021,
      ceo: 'N. S. Manigandan (Co-Founder & CEO)',
      investors: 'Incubated at SASTRA TBI (FIRST / ABLEST, Thanjavur)',
      tagline: 'Chennai-registered robotics startup (incubated at SASTRA TBI) building intelligent SLAM navigation, telepresence robots (Ubot) & mobile robots (Aryan).',
      product: 'Ubot telepresence/mixed-reality robot, Aryan navigation platform & SLAM software',
      clients: 'Healthcare, education, industrial automation & R&D labs',
      roles: 'Robotics Engineer (ROS/SLAM), Embedded Systems, Motor Control, Computer Vision',
      skills: ['ROS / SLAM', 'Mobile Robotics', 'Embedded C++', 'LiDAR Navigation', 'Telepresence'],
      website: 'https://crobottech.com',
      careers: 'https://crobottech.com',
      officialDomain: 'crobottech.com',
      hiringChannel: 'crobottech.com (official website)',
      hiringVerified: true,
      source: 'crobottech.com / SASTRA TBI / Times of India (Thanjavur)',
      newTech: 'Modular mixed-reality telepresence & autonomous indoor SLAM navigation robotics',
    },
    {
      id: 'w7_tn_robonetics',
      name: 'Robonetics Automation Solutions',
      state: 'Tamil Nadu',
      city: 'Chengalpattu',
      area: 'Singaperumal Koil, Chengalpattu – 603204 (prev. SASTRA TBI)',
      exactLocation: true,
      sector: 'robotics',
      stage: 'Seed',
      fundingTotal: 'SASTRA TBI Incubated · Est. 2018',
      tier: 'Tier A',
      lat: 12.7618,
      lng: 80.0046,
      founded: 2018,
      ceo: 'Prasanna Venkataramanan (Co-Founder)',
      investors: 'Incubated at FIRST TBI, SASTRA University (Thanjavur)',
      tagline: 'Industrial robotics startup incubated at SASTRA TBI designing & manufacturing Autonomous Mobile Robots (AMRs) and AGVs for factory intralogistics.',
      product: 'Industrial AMRs, AGVs & fleet-management software for warehouse material handling',
      clients: 'Manufacturing factories, automotive plants & logistics warehouses',
      roles: 'AMR / AGV Robotics, Embedded Firmware, PLC/Industrial Automation, Mechanical CAD',
      skills: ['AMR / AGV', 'ROS / Navigation', 'Motor Drives', 'Industrial Automation', 'Embedded C++'],
      website: 'https://roboneticssolutions.com',
      careers: 'https://roboneticssolutions.com',
      officialDomain: 'roboneticssolutions.com',
      hiringChannel: 'roboneticssolutions.com (official website)',
      hiringVerified: true,
      source: 'roboneticssolutions.com / SASTRA TBI (Thanjavur / TN)',
      newTech: 'Indigenous factory-floor autonomous mobile robots (AMRs) for intralogistics',
    },
    {
      id: 'w7_tn_3dsirpi',
      name: '3D Sirpi Printing Solutions',
      state: 'Tamil Nadu',
      city: 'Thanjavur',
      area: 'Neelagiri / SASTRA FIRST TBI, Thanjavur (Reg: Avadi, Chennai – 600071)',
      exactLocation: true,
      sector: 'materials',
      stage: 'Bootstrapped',
      fundingTotal: 'SASTRA FIRST TBI Incubated',
      tier: 'Tier A',
      lat: 10.7251,
      lng: 79.0168,
      ceo: 'Yuvaraja (Founder)',
      investors: 'Incubated at FIRST TBI, SASTRA University (DST-supported)',
      tagline: 'Additive-manufacturing startup incubated at FIRST TBI Thanjavur delivering commercial 3D printing, industrial prototyping & custom part fabrication.',
      product: 'Industrial FDM/SLA 3D printing & rapid hardware prototyping services',
      clients: 'Hardware startups, engineering colleges & regional manufacturing SMEs',
      roles: 'Additive Mfg Engineer, CAD/3D Design, Prototyping Ops, Materials Testing',
      skills: ['3D Printing (FDM/SLA)', 'CAD / SolidWorks', 'Rapid Prototyping', 'Additive Mfg'],
      website: 'https://www.sastratbi.in',
      careers: 'https://www.sastratbi.in',
      officialDomain: 'sastratbi.in',
      hiringChannel: 'SASTRA FIRST TBI ecosystem (Thanjavur)',
      hiringVerified: false,
      source: 'sastratbi.in (FIRST TBI, Thanjavur)',
      newTech: 'Accessible rapid additive manufacturing & prototyping for Tier-2 hardware teams',
    },
  ];

  // Register newly verified emails directly into VERIFIED_EMAIL_MAP
  window.VERIFIED_EMAIL_MAP = window.VERIFIED_EMAIL_MAP || {};
  WAVE7.forEach((s) => {
    if (s.applyEmail && !window.VERIFIED_EMAIL_MAP[s.id]) {
      window.VERIFIED_EMAIL_MAP[s.id] = {
        email: s.applyEmail,
        kind: s.applyEmailKind || 'Careers / HR',
        source: s.website,
      };
    }
  });

  // Register CEOs into CONTACTS_MAP
  window.CONTACTS_MAP = window.CONTACTS_MAP || {};
  WAVE7.forEach((s) => {
    if (s.ceo && !window.CONTACTS_MAP[s.id]) {
      window.CONTACTS_MAP[s.id] = { ceo: s.ceo, ceoEmail: '' };
    }
  });

  // Register investors/ownership into INVESTORS_MAP
  window.INVESTORS_MAP = window.INVESTORS_MAP || {};
  WAVE7.forEach((s) => {
    if (s.investors && !window.INVESTORS_MAP[s.id]) {
      window.INVESTORS_MAP[s.id] = { investors: s.investors, angels: '' };
    }
  });

  // Register missing city hubs in TN_CITIES
  if (Array.isArray(window.TN_CITIES)) {
    const extras = [
      { id: 'Vijayawada', label: 'Vijayawada', lat: 16.5062, lng: 80.648, zoom: 11 },
      { id: 'Thanjavur', label: 'Thanjavur', lat: 10.787, lng: 79.1378, zoom: 12 },
    ];
    extras.forEach((c) => {
      if (!window.TN_CITIES.some((x) => x.id === c.id)) window.TN_CITIES.push(c);
    });
  }

  // Append unique records into TN_INITIAL_STARTUPS
  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    const existingIds = new Set(window.TN_INITIAL_STARTUPS.map((s) => s.id));
    const existingNames = new Set(window.TN_INITIAL_STARTUPS.map((s) => String(s.name || '').trim().toLowerCase()));
    WAVE7.forEach((s) => {
      const nm = String(s.name || '').trim().toLowerCase();
      if (!existingIds.has(s.id) && !existingNames.has(nm)) {
        window.TN_INITIAL_STARTUPS.push(s);
        existingIds.add(s.id);
        existingNames.add(nm);
      }
    });
  }
})();

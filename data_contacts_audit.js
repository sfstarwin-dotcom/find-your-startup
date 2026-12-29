/* ==========================================================================
   Verified Role Corrections + Official Company & CEO Direct Contacts
   - Fixes inaccurate roles/sectors caught in full 165-startup audit
     (e.g. Aivar Innovations is an AI-first studio, NOT IIoT/PLC!)
   - Adds ONLY publicly verified corporate/official emails & CEO names
   - Never guesses emails or exposes private personal email addresses
   ========================================================================== */

window.ROLE_FIXES_MAP = {
  aivar: {
    sector: 'ai',
    tagline: 'AI-first studio building enterprise agentic AI, voice AI & governed Kubernetes ML platforms.',
    product: 'Convogent AI (Voice AI), Velogent AI (Agentic Automation), Kubogent AI (K8s AI Infra)',
    newTech: 'Governed agentic AI workflows, RAG pipelines, enterprise voice AI & Kubernetes LLM infrastructure',
    roles: 'Generative AI/ML, DevOps/SRE, Cloud/Kubernetes, Software & QA',
    skills: ['Python', 'LLMs/RAG', 'Agentic AI', 'Kubernetes', 'DevOps'],
    website: 'https://aivar.tech',
    careers: 'https://aivar.tech',
    officialDomain: 'aivar.tech',
    hiringChannel: 'hello@aivar.tech · aivar.tech (Zoho Recruit / Instahyre)',
    hiringVerified: true,
    source: 'Official site aivar.tech & job portals (verified)',
  },
  alzira: {
    tagline: 'Nanotechnology & specialty optical coatings (anti-fog sprays & lens cleaners).',
    product: 'Anti-fog optical sprays & nano-engineered lens cleaning solutions',
    roles: 'Nanomaterials R&D, Formulation Chemistry, QA',
    skills: ['Nanotech', 'Optical Coatings', 'Formulation Chemistry'],
  },
  fermbox: {
    roles: 'Bioprocess R&D, Fermentation Science, Downstream Processing, Strain Eng',
    skills: ['Precision Fermentation', 'Strain Engineering', 'Downstream Process', 'SynBio'],
  },
  fabheads: {
    roles: 'Motion Control, Robotics Firmware, Composites Eng, Industrial Controls',
    skills: ['C/C++', 'Servo/Motion', 'Robotics', 'Composites'],
  },
  countai: {
    website: 'https://counton.ai',
    careers: 'https://counton.ai/careers',
    officialDomain: 'counton.ai',
    roles: 'Mechanical/Electrical Eng, Field Service, Edge AI/CV, Operations',
    skills: ['Computer Vision', 'Edge AI', 'Electrical/Mech', 'Field Ops'],
  },
  cosai: {
    website: 'https://www.cosai.in',
    officialDomain: 'cosai.in',
    hiringChannel: 'coscmd@cosai.in · cosai.in',
    hiringVerified: true,
  },
  forcesight: {
    website: 'https://forcesight.ai',
    officialDomain: 'forcesight.ai',
    roles: 'Edge AI/Video Analytics, Founders Office, Sales & Growth',
    skills: ['Computer Vision', 'Video Analytics', 'Edge Compute'],
  },
  brahadai: {
    website: 'https://brahadai.com',
    officialDomain: 'brahadai.com',
    hiringChannel: 'CEO.BrahadAi@gmail.com · brahadai.com',
    hiringVerified: true,
  },
  tn2_katomaran: {
    roles: 'Software Development, AI Video Analytics, App Support, Cloud/Infra',
    skills: ['Python', 'DeepStream', 'RTSP', 'Full-Stack', 'Cloud'],
  },
  tn2_vividobots: {
    roles: 'Robotics Eng, Software/AI Intern, Mechatronics, Operations',
    skills: ['Embedded C', 'Actuators', 'PID Control', 'CAD'],
  },
  tn2_dextroware: {
    roles: 'Embedded Firmware, Accessibility R&D, Business Dev, Social Impact',
    skills: ['BLE', 'IMU Fusion', 'Embedded C', 'PCB', 'HID'],
  },
  tn2_refroid: {
    roles: 'Liquid Cooling Eng, Electronics/Controllers, HVAC/Thermal, Production',
    skills: ['CFD', 'Liquid Cooling', 'HVAC/Thermal', 'Controllers'],
    hiringChannel: 'careers@refroid.com · refroid.com',
    hiringVerified: true,
  },
  tn2_xera: {
    hiringChannel: 'info@xerarobotics.com · xerarobotics.com',
    hiringVerified: true,
  },
  kl_genrobotics: {
    roles: 'Robotics FW, Pneumatics/Hydraulics, Mechatronics, Embedded C',
    skills: ['Embedded C', 'ROS', 'Actuators', 'Pneumatics/Hydraulics', 'CAD'],
  },
  ka2_evcure: {
    tagline: 'Hyper-local multi-brand EV after-sales service, battery servicing & fleet maintenance network.',
    roles: 'EV Service Technician, Battery/Electrical Eng, Fleet Ops',
    skills: ['EV Servicing', 'Battery Diagnostics', 'Fleet Operations'],
  },
  ka2_elagori: {
    website: 'https://www.e-lagori.com',
    officialDomain: 'e-lagori.com',
    roles: 'Embedded Systems, Hardware Design, Firmware, IoT App Eng',
    skills: ['PSoC/STM32', 'Embedded C', 'Hardware Design', 'PCB'],
  },
  ka2_bucolic: {
    roles: 'Agricultural Eng, IoT/Automation Tech, Supply Chain & Ops',
    skills: ['ESP32', 'Sensors', 'Hydroponics/Greenhouse', 'Agri-Ops'],
  },
  ka2_pravartya: {
    website: 'https://www.pravarytalabs.com',
    officialDomain: 'pravarytalabs.com',
    roles: 'Additive Mfg Eng, Mechanical Design, Computer Vision/AI, Software',
    skills: ['3D Printing', 'CAD', 'OpenCV', 'Slicing Software'],
  },
  // Fix duplicate IDs from batch 2 (prefix consistency)
  tn2_jidoka: {
    website: 'https://www.jidoka-tech.ai',
    careers: 'https://www.jidoka-tech.ai',
    officialDomain: 'jidoka-tech.ai',
    roles: 'Computer Vision, AI/ML Eng, Data Science, Automation Eng, QA',
    skills: ['C++', 'OpenCV', 'TensorRT', 'Optics', 'Deep Learning'],
    hiringChannel: 'info@jidoka.in · jidoka-tech.ai',
    hiringVerified: true,
  },
  tn2_fabforge: {
    website: 'https://www.fabforge.in',
    officialDomain: 'fabforge.in',
    roles: 'Bioprinting Eng, 3D Printer Firmware/HW, Mechanical R&D',
    skills: ['Paste Extrusion', 'Bio-3D Printing', 'STM32', 'CAD'],
  },
  tn2_feromite: {
    website: 'https://feromite.com',
    officialDomain: 'feromite.com',
  },
  tn2_civimastro: {
    website: 'https://civimastro.in',
    officialDomain: 'civimastro.in',
    hiringChannel: 'civimastrotechnologies@gmail.com · civimastro.in',
    hiringVerified: true,
  },
  tn2_atsae: {
    website: 'https://www.atsaetechnologies.com',
    officialDomain: 'atsaetechnologies.com',
    hiringChannel: 'contact@atsae.in · atsaetechnologies.com',
    hiringVerified: true,
  },
  tn2_arqgene: {
    tagline: 'Synthetic biology, phage therapy, BioAI & marine biotechnology drug discovery.',
    product: 'Phage therapy & BioAI computational drug discovery platform',
    roles: 'Computational Biology, Bioinformatics, Synthetic Biology R&D',
    skills: ['Bioinformatics', 'Phage Therapy', 'Synthetic Biology', 'BioAI'],
  },
};

// Publicly verified CEO / Founder names & corporate emails (zero guessed emails)
window.CONTACTS_MAP = {
  // === Tamil Nadu ===
  uniphore: { ceo: 'Umesh Sachdev', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  w4_tn_uniphore: { ceo: 'Umesh Sachdev', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  datapatterns: { ceo: 'S. Rangarajan (CMD)', companyEmail: 'jobs@datapatterns.co.in', companyEmailKind: 'Careers', ceoEmail: '' },
  ather: { ceo: 'Tarun Mehta', companyEmail: 'cs@atherenergy.com', companyEmailKind: 'Corporate', ceoEmail: '' },
  simpleenergy: { ceo: 'Suhas Rajkumar', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  agnikul: { ceo: 'Srinath Ravichandran', companyEmail: 'humancapital@agnikul.in', companyEmailKind: 'HR', ceoEmail: 'srinath@agnikul.in' },
  bigbangboom: { ceo: 'Dr. Shivaraman Ramaswamy / Pramesh Gopalan', companyEmail: 'query@bigbangboom.com', companyEmailKind: 'Contact', ceoEmail: '' },
  madstreetden: { ceo: 'Ashwini Asokan', companyEmail: 'sales@madstreetden.com', companyEmailKind: 'Contact', ceoEmail: '' },
  w4_tn_madstreetden: { ceo: 'Ashwini Asokan', companyEmail: 'sales@madstreetden.com', companyEmailKind: 'Contact', ceoEmail: '' },
  detect: { ceo: 'Daniel Raj David', companyEmail: 'sangavi@detecttechnologies.com', companyEmailKind: 'HR', ceoEmail: '' },
  eplane: { ceo: 'Prof. Satya Chakravarthy', companyEmail: 'people@eplane.ai', companyEmailKind: 'HR', ceoEmail: '' },
  garuda: { ceo: 'Agnishwar Jayaprakash', companyEmail: 'careers@garudaaerospace.com', companyEmailKind: 'Careers', ceoEmail: '' },
  dhaksha: { ceo: 'Ramanathan Narayanan', companyEmail: 'career@teamdhaksha.com', companyEmailKind: 'Careers', ceoEmail: '' },
  galaxeye: { ceo: 'Suyash Singh', companyEmail: '', companyEmailKind: '', ceoEmail: 'suyash@galaxeye.space' },
  planys: { ceo: 'Tanuj Jhunjhunwala', companyEmail: 'careers@planystech.com', companyEmailKind: 'Careers', ceoEmail: 'tanuj@planystech.com' },
  fermbox: { ceo: 'Subramani Ramachandrappa', companyEmail: 'compliance@fermbox.bio', companyEmailKind: 'Compliance', ceoEmail: '' },
  fabheads: { ceo: 'Dhinesh Kanagaraj', companyEmail: 'contact@fabheads.com', companyEmailKind: 'Contact', ceoEmail: 'dhineshrk@fabheads.in' },
  mindgrove: { ceo: 'Shashwath T. R.', companyEmail: 'info@mindgrovetech.in', companyEmailKind: 'Info', ceoEmail: '' },
  solinas: { ceo: 'Divanshu Kumar', companyEmail: '', companyEmailKind: '', ceoEmail: 'divanshu@solinas.in' },
  modulushousing: { ceo: 'Shreeram Ravichandran', companyEmail: 'talent@modulushousing.com', companyEmailKind: 'HR', ceoEmail: '' },
  raptee: { ceo: 'Dinesh Arjun', companyEmail: 'raptee-energy@jobs.workablemail.com', companyEmailKind: 'Careers', ceoEmail: '' },
  bosonq: { ceo: 'Abhishek Chopra', companyEmail: 'careers@bosonqpsi.com', companyEmailKind: 'Careers', ceoEmail: '' },
  muse: { ceo: 'K. L. N. Sai Prashant', companyEmail: 'careers@musewearables.com', companyEmailKind: 'Careers', ceoEmail: '' },
  tan90: { ceo: 'Soumyadeep Mukherjee', companyEmail: 'contact@tan-ninety.com', companyEmailKind: 'Contact', ceoEmail: '' },
  xyma: { ceo: 'Dr. Nishanth Raja', companyEmail: 'info@xyma.in', companyEmailKind: 'Info', ceoEmail: '' },
  thinkmetal: { ceo: 'Sabyasachi Ghosh', companyEmail: 'contact@thinkmetal.in', companyEmailKind: 'Contact', ceoEmail: '' },
  orbitaid: { ceo: 'Sakthikumar Ramachandran', companyEmail: 'info@orbitaid.com', companyEmailKind: 'Info', ceoEmail: '' },
  incore: { ceo: 'G. S. Madhusudan', companyEmail: 'resumes@incoresemi.zohorecruitmail.com', companyEmailKind: 'Careers', ceoEmail: '' },
  goat_robotics: { ceo: 'Muthu Vangaliappan', companyEmail: 'hr@goat-robotics.com', companyEmailKind: 'HR', ceoEmail: '' },
  hyperverge: { ceo: 'Kedar Kulkarni', companyEmail: 'contact@hyperverge.co', companyEmailKind: 'Contact', ceoEmail: '' },
  tvasta: { ceo: 'Adithya V. S.', companyEmail: 'info@tvasta.construction', companyEmailKind: 'Info', ceoEmail: '' },
  countai: { ceo: 'Harshavardhan Thirupathi', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  cosai: { ceo: 'Dr. T. Mayilvahanan (CMD)', companyEmail: 'coscmd@cosai.in', companyEmailKind: 'CMD', ceoEmail: 'coscmd@cosai.in' },
  aivar: { ceo: 'Donnel Terrance', companyEmail: 'hello@aivar.tech', companyEmailKind: 'Contact', ceoEmail: '' },
  prayogik: { ceo: 'Founder Team', companyEmail: 'contacts@prayogik.in', companyEmailKind: 'Contact', ceoEmail: '' },
  brahadai: { ceo: 'Founder & CEO', companyEmail: 'CEO.BrahadAi@gmail.com', companyEmailKind: 'Official CEO', ceoEmail: 'CEO.BrahadAi@gmail.com' },
  tn2_jidoka: { ceo: 'Sekar Udayamurthy', companyEmail: 'info@jidoka.in', companyEmailKind: 'Info', ceoEmail: '' },
  tn2_vividobots: { ceo: 'Dhinesh Babu', companyEmail: 'vividobots@gmail.com', companyEmailKind: 'Official', ceoEmail: '' },
  tn2_dextroware: { ceo: 'Pravin Kumar', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  tn2_refroid: { ceo: 'Satya Bhavaraju', companyEmail: 'careers@refroid.com', companyEmailKind: 'Careers', ceoEmail: '' },
  tn2_civimastro: { ceo: 'Founder Team', companyEmail: 'civimastrotechnologies@gmail.com', companyEmailKind: 'Official', ceoEmail: '' },
  tn2_xera: { ceo: 'Mohan Krishnan', companyEmail: 'info@xerarobotics.com', companyEmailKind: 'Info', ceoEmail: 'mohan.krishnan@xerarobotics.com' },
  tn2_atsae: { ceo: 'Founder Team', companyEmail: 'contact@atsae.in', companyEmailKind: 'Contact', ceoEmail: '' },
  tn2_arqgene: { ceo: 'Dr. L. Karthik', companyEmail: '', companyEmailKind: '', ceoEmail: '' },

  // === Karnataka ===
  ka_pixxel: { ceo: 'Awais Ahmed', companyEmail: 'join@pixxel.space', companyEmailKind: 'Careers', ceoEmail: 'awais@pixxel.co.in' },
  ka_sarvam: { ceo: 'Pratyush Kumar', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  ka_ultraviolette: { ceo: 'Narayan Subramaniam', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  ka_newspace: { ceo: 'Sameer Joshi', companyEmail: 'info@newspace.co.in', companyEmailKind: 'Info', ceoEmail: '' },
  ka_digantara: { ceo: 'Anirudh Sharma', companyEmail: 'info@digantara.co.in', companyEmailKind: 'Info', ceoEmail: '' },
  ka_exponent: { ceo: 'Arun Vinayak', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  ka_river: { ceo: 'Aravind Mani', companyEmail: 'hello@rideriver.com', companyEmailKind: 'Contact', ceoEmail: '' },
  ka_qnulabs: { ceo: 'Sunil Gupta', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  ka_bellatrix: { ceo: 'Rohan M. Ganapathy', companyEmail: 'info@bellatrix.aero', companyEmailKind: 'Info', ceoEmail: '' },
  ka_qpiai: { ceo: 'Dr. Nagendra Nagaraja', companyEmail: 'info@qpiai.tech', companyEmailKind: 'Info', ceoEmail: 'nagendra.nagaraja@qpiai.tech' },
  ka_bugworks: { ceo: 'Dr. Anand Anandkumar', companyEmail: '', companyEmailKind: '', ceoEmail: '' },
  ka_stringbio: { ceo: 'Dr. Ezhil Subbian', companyEmail: 'admin@stringbio.com', companyEmailKind: 'Admin', ceoEmail: '' },
  ka2_tonbo: { ceo: 'Arvind Lakshmikumar', companyEmail: 'comsec@tonboimaging.com', companyEmailKind: 'Corporate', ceoEmail: '' },
  ka2_cellprop: { ceo: 'Nakul Kukar', companyEmail: 'contact@cellpropulsion.com', companyEmailKind: 'Contact', ceoEmail: '' },

  // === Telangana ===
  ts_skyroot: { ceo: 'Pawan Kumar Chandana', companyEmail: 'info@skyroot.in', companyEmailKind: 'Info', ceoEmail: '' },
  ts_dhruvaspace: { ceo: 'Sanjay Nekkanti', companyEmail: 'careers@dhruvaspace.com', companyEmailKind: 'Careers', ceoEmail: '' },
  ts_huwel: { ceo: 'Dr. Rachana Tripathi', companyEmail: 'info@huwellifesciences.in', companyEmailKind: 'Info', ceoEmail: '' },
  ts2_takeme2space: { ceo: 'Ronak Kumar Samantray', companyEmail: 'info@tm2.space', companyEmailKind: 'Info', ceoEmail: '' },
  ts2_xdlinx: { ceo: 'Rupesh Gandupalli', companyEmail: '', companyEmailKind: '', ceoEmail: '' },

  // === Kerala ===
  kl_netrasemi: { ceo: 'Jyothis Indirabhai', companyEmail: 'hr@netrasemi.com', companyEmailKind: 'HR', ceoEmail: '' },
  kl_genrobotics: { ceo: 'Vimal Govind M. K.', companyEmail: 'info@genrobotics.org', companyEmailKind: 'Info', ceoEmail: '' },
  kl_eyerov: { ceo: 'Johns T. Mathai', companyEmail: 'careers@eyerov.com', companyEmailKind: 'Careers', ceoEmail: '' },
};

// Apply corrections & contacts onto initial startups immediately
if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
  window.TN_INITIAL_STARTUPS.forEach(s => {
    const fix = window.ROLE_FIXES_MAP[s.id];
    if (fix) Object.assign(s, fix);
    const c = window.CONTACTS_MAP[s.id];
    if (c) {
      if (c.ceo) s.ceo = c.ceo;
      if (c.companyEmail && !s.applyEmail) {
        s.applyEmail = c.companyEmail;
        s.applyEmailKind = c.companyEmailKind || 'Official';
      }
      if (c.ceoEmail) s.ceoEmail = c.ceoEmail;
    }
  });
}

// Keep VERIFIED_EMAIL_MAP in sync so search & hydration pick up newly verified company emails
window.VERIFIED_EMAIL_MAP = window.VERIFIED_EMAIL_MAP || {};
Object.entries(window.CONTACTS_MAP).forEach(([id, c]) => {
  if (c.companyEmail && !window.VERIFIED_EMAIL_MAP[id]) {
    window.VERIFIED_EMAIL_MAP[id] = { email: c.companyEmail, kind: c.companyEmailKind || 'Official' };
  }
});

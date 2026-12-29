/* ==========================================================================
   Resume-Aware Apply, Fit Evaluator & Tailored Mail Generator
   - 100% client-side parsing (TXT / MD / DOCX native ZIP + PDF via pdf.js)
   - Zero server uploads — stored locally in localStorage if user opts in
   - Honest fit verdict (Strong / Moderate / Stretch) with matched & gap skills
   - Tailors Subject + Body for Company Email, CEO Direct Email, or Portal Note
   ========================================================================== */
(function () {
  const RESUME_KEY = 'fys_resume_profile_v1';
  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  // Comprehensive deep-tech + startup role keyword dictionary: [displayLabel, regex]
  const SKILL_DICT = [
    // Embedded / Firmware / Hardware
    ['Embedded C', /\bembedded\s*c\b|\bc\s*\/\s*c\+\+|\bc99\b/i],
    ['C', /(?<![a-zA-Z0-9#+])c(?![a-zA-Z0-9#+])/],
    ['C++', /\bc\+\+|\bcpp\b/i],
    ['Rust', /\brust\b/i],
    ['ARM Cortex', /\barm\b|\bcortex-?[ma]\d*/i],
    ['STM32', /\bstm32\b/i],
    ['ESP32', /\besp32\b|\besp-?idf\b/i],
    ['nRF52 / BLE', /\bnrf\d*\b|\bble\b|\bbluetooth\b/i],
    ['FreeRTOS / RTOS', /\bfreertos\b|\brtos\b|\bzephyr\b|\bembos\b|\bthreadx\b/i],
    ['Embedded Linux', /\bembedded\s*linux\b|\byocto\b|\bbuildroot\b|\blinux\s*kernel\b|\bdevice\s*drivers?\b|\bbsp\b/i],
    ['Linux', /\blinux\b|\bubuntu\b/i],
    ['SPI / I2C / UART', /\bspi\b|\bi2c\b|\buart\b|\bmodbus\b/i],
    ['CAN / Automotive', /\bcan\s*bus\b|\bcanfd\b|\bj1939\b|\bautosar\b|\blins?\b|\bcan\b/i],
    ['LoRa / RF', /\blora\b|\blorawan\b|\brf\b|\bradio\s*frequency\b|\bantenna\b|\brf\s*design\b|\bmmwave\b|\bradar\b|\bmicrowave\b/i],
    ['PCB Design', /\bpcb\b|\bkicad\b|\baltium\b|\bcadence\s*allegro\b|\borcad\b|\beagle\b|\bschematic\b/i],
    ['Hardware Design', /\bhardware\s*design\b|\bhdd\b|\belectronics\s*design\b|\banalog\b|\bmixed[-\s]signal\b|\bbom\b|\bemi\/?emc\b/i],
    ['Power Electronics', /\bpower\s*electronics\b|\binverter\b|\bdc-?dc\b|\bmosfet\b|\bigbt\b|\bcharger\b|\bsmps\b/i],
    ['BMS / Battery', /\bbms\b|\bbattery\b|\blithium\b|\blfp\b|\bnmc\b|\bsoc\/soh\b|\bcell\s*pack\b/i],
    ['Motor Control', /\bmotor\s*control\b|\bpmsm\b|\bbldc\b|\bfoc\b|\bservo\b|\bactuator/i],
    ['Sensors / Instrumentation', /\bsensors?\b|\bimu\b|\blidar\b|\bultrasonic\b|\bthermocouple\b|\bdaqs?\b|\boscilloscope\b|\bmultimeter\b/i],
    ['PLC / SCADA', /\bplc\b|\bscada\b|\bhmi\b|\bprofibus\b/i],
    // Silicon / FPGA / VLSI
    ['FPGA', /\bfpga\b|\bxilinx\b|\bvivado\b|\baltera\b|\bquartus\b|\blattice\b/i],
    ['Verilog / SystemVerilog', /\bsystemverilog\b|\bverilog\b|\bvhdl\b|\brtl\b|\buvm\b/i],
    ['ASIC / VLSI', /\basic\b|\bvlsi\b|\bphysical\s*design\b|\bdesign\s*verification\b|\bsta\b|\bsynthesis\b|\bsoc\b/i],
    ['RISC-V', /\brisc-?v\b|\bshakti\b/i],
    ['DSP / Signal Processing', /\bdsp\b|\bsignal\s*processing\b|\bfft\b|\bkalman\b/i],
    // Robotics / Aero / Mech / EV
    ['Robotics / ROS', /\bros2?\b|\brobotics\b|\bslam\b|\bgazebo\b|\bmoveit\b|\bmechatronics\b/i],
    ['Control Systems', /\bpid\b|\bcontrol\s*systems?\b|\bgnc\b|\bflight\s*control\b|\bpx4\b|\bardupilot\b|\bavionics\b/i],
    ['UAV / Drones', /\buav\b|\bdrones?\b|\bquadcopter\b|\bevtol\b|\bfixed[-\s]wing\b/i],
    ['CAD / Mechanical', /\bsolidworks\b|\bcatia\b|\bfusion\s*360\b|\bnx\b|\bautocad\b|\bcad\b|\bgd&t\b|\bcreo\b/i],
    ['FEA / CAE / ANSYS', /\bansys\b|\bfea\b|\bcae\b|\babqus\b|\bnastran\b|\bstructural\b|\baeroelastic/i],
    ['CFD / Thermal', /\bcfd\b|\bfluent\b|\bopenfoam\b|\bthermal\b|\bhvac\b|\bliquid\s*cooling\b|\bheat\s*transfer\b/i],
    ['MATLAB / Simulink', /\bmatlab\b|\bsimulink\b|\bmodel[-\s]based\b/i],
    ['Composites / Materials', /\bcomposites?\b|\bcarbon\s*fiber\b|\b3d\s*print\b|\badditive\b|\bmetallurg/i],
    ['Propulsion / Space', /\bpropulsion\b|\brocket\b|\bcryogenic\b|\borbit\b|\bsatellite\b|\bspacecraft\b|\bpayload\b|\baerodynamics?\b/i],
    ['Optics / Photonics', /\boptics?\b|\boptical\b|\bphotonics?\b|\blaser\b|\bsensor\s*fusion\b|\bcamera\b/i],
    ['EV / Automotive', /\belectric\s*vehicle\b|\bev\b|\bpowertrain\b|\bchassis\b|\bsuspension\b|\bvehicle\s*integration\b|\bdyno\b/i],
    ['Manufacturing / QA', /\bmanufacturing\b|\bqa\/qc\b|\bquality\b|\bfmea\b|\biso\s*9001\b|\blean\b|\bsix\s*sigma\b|\bproduction\b|\bate\b|\bharness\b|\bait\b/i],
    ['Supply Chain / SCM', /\bsupply\s*chain\b|\bscm\b|\bprocurement\b|\binventory\b|\blogistics\b|\bvendor\b/i],
    // AI / ML / Data / Software / Cloud
    ['Python', /\bpython\b/i],
    ['PyTorch / TensorFlow', /\bpytorch\b|\btensorflow\b|\bkeras\b|\bdeep\s*learning\b|\bneural\s*net/i],
    ['Machine Learning', /\bmachine\s*learning\b|\bml\b|\bscikit-?learn\b|\bxgboost\b|\bdata\s*scien/i],
    ['Computer Vision', /\bcomputer\s*vision\b|\bopencv\b|\byolo\b|\bimage\s*processing\b|\bdeepstream\b|\btensorrt\b|\bobject\s*detection\b/i],
    ['LLMs / GenAI / RAG', /\bllm\b|\bgenai\b|\bgenerative\s*ai\b|\brag\b|\blangchain\b|\bagentic\b|\btransformers?\b|\bnlp\b|\bfine-?tun/i],
    ['Edge AI / TinyML', /\bedge\s*ai\b|\btinyml\b|\bonnx\b|\bquantiz/i],
    ['MLOps / Inference', /\bmlops\b|\bvllm\b|\bkernels?\b|\bcuda\b|\btriton\b|\binference\b|\bmlflow\b|\bweights\s*&?\s*biases\b/i],
    ['Kubernetes / Docker', /\bkubernetes\b|\bk8s\b|\bdocker\b|\bhelm\b|\bcontainer/i],
    ['Cloud (AWS / GCP / Azure)', /\baws\b|\bgcp\b|\bazure\b|\bcloud\b|\bterraform\b|\biam\b|\bsre\b/i],
    ['DevOps / CI-CD', /\bdevops\b|\bci\/?cd\b|\bgithub\s*actions\b|\bjenkins\b|\bdevsecops\b|\bprometheus\b|\bgrafana\b/i],
    ['JavaScript / TypeScript', /\bjavascript\b|\btypescript\b|\bjs\b|\bts\b/i],
    ['React / Next.js', /\breact\b|\bnext\.?js\b|\bfrontend\b|\bfront-?end\b|\btailwind\b|\bhtml\b|\bcss\b/i],
    ['Node.js / Backend', /\bnode\.?js\b|\bexpress\b|\bbackend\b|\bback-?end\b|\bfull-?stack\b|\bapi\b|\brest\b|\bgraphql\b/i],
    ['Django / FastAPI', /\bdjango\b|\bfastapi\b|\bflask\b/i],
    ['Golang / Java / Flutter', /\bgolang\b|\bgo\b|\bjava\b|\bflutter\b|\bkotlin\b|\bspring\b/i],
    ['SQL / Databases', /\bsql\b|\bpostgres\b|\bmysql\b|\bmongodb\b|\bredis\b|\bkafka\b|\bdata\s*engineer/i],
    ['QA / SDET / Automation', /\bsdet\b|\bselenium\b|\bplaywright\b|\bcypress\b|\bautomation\s*test\b|\bqa\b|\btesting\b/i],
    ['Cybersecurity', /\bcybersecurity\b|\bsecurity\b|\biam\b|\bhsm\b|\bcryptograph|\bpqc\b|\bpenetration\b|\bappsec\b/i],
    // Quantum / Bio / Chem / Nanotech
    ['Quantum Computing', /\bquantum\b|\bqiskit\b|\bqubit\b|\bqkd\b|\bqrng\b|\bcirq\b|\bpennylane\b/i],
    ['Biotech / SynBio', /\bbiotech\b|\bbioinformatics\b|\bmolecular\b|\bmicrobiolog|\bfermentation\b|\bsynthetic\s*biology\b|\bcrispr\b|\bphage\b|\bbiopharma\b/i],
    ['Chemistry / Nanotech', /\bnanotech\b|\bformulation\b|\bcoatings?\b|\bpolymer\b|\bmaterial\s*science\b|\bchemistry\b/i],
    // Business / Product / Sales / Finance
    ['Sales / BD / GTM', /\bsales\b|\bbusiness\s*development\b|\bgtm\b|\benterprise\s*sales\b|\bb2b\b|\baccount\s*manager\b|\bpre-?sales\b|\bbdr\b/i],
    ['Product / Program Mgmt', /\bproduct\s*manager\b|\bproduct\s*management\b|\btpm\b|\bprogram\s*manager\b|\bproject\s*manager\b|\broadmap\b/i],
    ['Finance / Accounts', /\bfinance\b|\baccounting\b|\btally\b|\bgst\b|\baudit\b|\bchartered\b|\bcfa\b/i],
    ['BFSI / Banking', /\bbfsi\b|\bbanking\b|\bfinancial\s*services\b|\bfintech\b|\binsurance\b/i],
    ['Marketing / Content', /\bmarketing\b|\bcontent\b|\bseo\b|\bbrand\b|\bsocial\s*media\b|\bgrowth\b/i],
    ['Operations / HR', /\boperations\b|\bhr\b|\brecruit|\btalent\s*acquisition\b|\bhuman\s*resources\b/i],
    ['UI/UX / Architecture', /\bfigma\b|\bui\/?ux\b|\bproduct\s*design\b|\barchitect\b|\bindustrial\s*design\b/i],
    ['Git / Jira / ERP', /\bgit\b|\bgithub\b|\berpnext\b|\bfrappe\b|\bsap\b|\bplm\b|\bteamcenter\b/i],
  ];

  // Role category buckets for honest mismatch detection (e.g. Sales vs Engineering)
  const ROLE_BUCKETS = {
    sales_biz: /\b(sales|bd|business development|account manager|bdr|gtm|marketing|content|finance|accounts|hr|legal|company secretary|procurement|stores|scm|supply chain|bfsi|domain sme|customer success|strategist|analyst)\b/i,
    sw_ai: /\b(software|sde|full[- ]?stack|front[- ]?end|back[- ]?end|developer|python|react|node|django|golang|devops|sre|cloud|kubernetes|ml|ai|data scien|nlp|llm|rag|computer vision|mlops|security|sdet|erpnext)\b/i,
    hw_emb: /\b(embedded|firmware|hardware|pcb|fpga|asic|vlsi|rtl|verilog|rf|radar|avionics|power electronics|bms|motor|electrical|electronics|driver|obc|analog|pcb|microcontroller|stm32|esp32|rtos|can)\b/i,
    mech_aero: /\b(mechanical|aerospace|aero|structural|loads|aeroelastic|composites|thermal|cfd|fea|cae|cad|propulsion|optics|opto|vehicle|suspension|chassis|robotics|mechatronics|actuator|pneumatics|hydraulics|ait|integration|manufacturing|plant|tooling|quality|qa\/qc|maintenance|pilot|drone|uav|satellite)\b/i,
    quantum_bio: /\b(quantum|qkd|qrng|physics|materials|biotech|bioinformatics|fermentation|molecular|strain|synbio|phage|nanotech|chemistry|formulation)\b/i,
  };

  function getStoredResume() {
    try {
      const raw = localStorage.getItem(RESUME_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      return p && typeof p === 'object' && p.text ? p : null;
    } catch { return null; }
  }

  function saveResume(profile) {
    try {
      // Limit text stored to 24KB to keep localStorage fast and safe
      const safe = { ...profile, text: String(profile.text || '').slice(0, 24000) };
      localStorage.setItem(RESUME_KEY, JSON.stringify(safe));
    } catch { /* ignore quota errors */ }
  }

  function clearResume() {
    try { localStorage.removeItem(RESUME_KEY); } catch { /* ignore */ }
  }

  function extractSkillsFromText(text) {
    if (!text) return [];
    const found = [];
    for (const [label, re] of SKILL_DICT) {
      if (re.test(text)) found.push(label);
    }
    return found;
  }

  function detectBuckets(text) {
    const out = [];
    for (const [k, re] of Object.entries(ROLE_BUCKETS)) {
      if (re.test(text || '')) out.push(k);
    }
    return out;
  }

  function extractResumeProfile(text, fileName = 'Pasted Resume') {
    const clean = String(text || '').replace(/\r/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    const emailMatch = clean.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = clean.match(/(?:\+?\d{1,3}[\s-]?)?(?:[6-9]\d{9}|\d{3}[\s-]\d{3}[\s-]\d{4})/);
    const linkedinMatch = clean.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_.-]+/i);
    const githubMatch = clean.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_.-]+/i);

    // Heuristic candidate name: first non-empty short line without email/phone/keywords
    const lines = clean.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 8);
    let name = '';
    for (const ln of lines) {
      if (ln.includes('@') || /\d{5,}/.test(ln) || /https?:|linkedin|github|resume|curriculum|vitae|summary|objective|profile/i.test(ln)) continue;
      if (ln.length >= 2 && ln.length <= 42 && /^[a-zA-Z][a-zA-Z .'-]+$/.test(ln)) {
        name = ln.replace(/\s+/g, ' ');
        break;
      }
    }

    // Years of experience
    let expLabel = '';
    const yrsMatch = clean.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)/i);
    if (yrsMatch) {
      expLabel = `${yrsMatch[1]}+ yrs exp`;
    } else if (/\bfresher\b|\bgraduating\b|\bfinal year\b|\bintern\b|\b2025\b|\b2026\b|\b2027\b/i.test(clean)) {
      expLabel = 'Student / Fresher / Intern';
    }

    // Education hint
    const eduMatch = clean.match(/\b(Ph\.?D|M\.?Tech|M\.?E\.?|M\.?S\.?|MBA|B\.?Tech|B\.?E\.?|B\.?Sc|BCA|MCA)\b/i);
    const education = eduMatch ? eduMatch[1] : '';

    const skills = extractSkillsFromText(clean);
    const buckets = detectBuckets(skills.join(' ') + ' ' + clean.slice(0, 2000));

    return {
      fileName,
      name,
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0].trim() : '',
      linkedin: linkedinMatch ? (linkedinMatch[0].startsWith('http') ? linkedinMatch[0] : 'https://' + linkedinMatch[0]) : '',
      github: githubMatch ? (githubMatch[0].startsWith('http') ? githubMatch[0] : 'https://' + githubMatch[0]) : '',
      expLabel,
      education,
      skills,
      buckets,
      wordCount: clean ? clean.split(/\s+/).length : 0,
      text: clean,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  }

  /* ---- Native client-side DOCX parser (ZIP + DecompressionStream, zero CDN) ---- */
  async function readDocxText(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    let offset = 0;
    const dec = new TextDecoder('utf-8');
    const chunks = [];

    while (offset + 30 <= bytes.length) {
      const sig = view.getUint32(offset, true);
      if (sig !== 0x04034b50) break; // local file header
      const compression = view.getUint16(offset + 8, true);
      const compSize = view.getUint32(offset + 18, true);
      const nameLen = view.getUint16(offset + 26, true);
      const extraLen = view.getUint16(offset + 28, true);
      const name = dec.decode(bytes.subarray(offset + 30, offset + 30 + nameLen));
      const dataStart = offset + 30 + nameLen + extraLen;
      const dataEnd = dataStart + compSize;

      if (name === 'word/document.xml' && dataEnd <= bytes.length && compSize > 0) {
        const compBytes = bytes.subarray(dataStart, dataEnd);
        let xml = '';
        if (compression === 0) {
          xml = dec.decode(compBytes);
        } else if (compression === 8 && typeof DecompressionStream !== 'undefined') {
          const ds = new DecompressionStream('deflate-raw');
          const writer = ds.writable.getWriter();
          writer.write(compBytes);
          writer.close();
          const resp = new Response(ds.readable);
          xml = await resp.text();
        }
        if (xml) {
          const text = xml
            .replace(/<\/w:p>/g, '\n')
            .replace(/<w:tab\/>/g, ' ')
            .replace(/<w:br\/>/g, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
          chunks.push(text);
          break;
        }
      }
      if (compSize === 0) break; // data descriptor fallback guard
      offset = dataEnd;
    }
    if (!chunks.length) {
      throw new Error('Could not extract text from this DOCX file. Try pasting your resume text or saving as TXT/PDF.');
    }
    return chunks.join('\n');
  }

  /* ---- Lazy PDF.js loader + text extractor ---- */
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = PDFJS_CDN;
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF parser failed to initialize.'));
        }
      };
      s.onerror = () => reject(new Error('Could not load PDF parser (check internet) — paste your resume text below instead.'));
      document.head.appendChild(s);
    });
  }

  async function readPdfText(arrayBuffer) {
    const pdfjs = await loadPdfJs();
    const doc = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    const maxPages = Math.min(doc.numPages, 6);
    for (let i = 1; i <= maxPages; i++) {
      const page = await doc.getPage(i);
      const tc = await page.getTextContent();
      pages.push(tc.items.map(it => it.str).join(' '));
    }
    const text = pages.join('\n\n').trim();
    if (text.length < 30) {
      throw new Error('This PDF looks scanned/image-only (no selectable text). Please paste your resume text below.');
    }
    return text;
  }

  async function parseResumeFile(file) {
    const name = file.name || 'resume';
    const lower = name.toLowerCase();
    let text = '';
    if (lower.endsWith('.txt') || lower.endsWith('.md') || file.type === 'text/plain') {
      text = await file.text();
    } else if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
      text = await readPdfText(await file.arrayBuffer());
    } else if (lower.endsWith('.docx')) {
      text = await readDocxText(await file.arrayBuffer());
    } else {
      throw new Error('Supported formats: PDF, DOCX, TXT, or MD — or paste your resume text below.');
    }
    if (!text || text.trim().length < 20) {
      throw new Error('Resume appears empty or too short. Please check the file or paste the text directly.');
    }
    return extractResumeProfile(text, name);
  }

  /* ---- Role-Fit Evaluator ("Is it good for me to apply?") ---- */
  function evaluateFit(resume, startup, targetRole) {
    if (!resume || !startup) return null;

    const roleTitle = targetRole?.title || '';
    const roleDept = targetRole?.dept || '';
    const roleExp = targetRole?.exp || '';
    const reqText = roleTitle
      ? `${roleTitle} ${roleDept} ${(startup.skills || []).join(' ')} ${startup.newTech || ''} ${startup.tagline || ''}`
      : `${startup.roles || ''} ${(startup.skills || []).join(' ')} ${startup.newTech || ''} ${startup.product || ''} ${startup.tagline || ''}`;

    const roleSpecificSkills = roleTitle ? extractSkillsFromText(`${roleTitle} ${roleDept}`) : [];
    const companySkills = extractSkillsFromText(`${(startup.skills || []).join(' ')} ${startup.roles || ''} ${startup.newTech || ''}`);

    // Combine deduplicated required skills (role-specific first!)
    const required = [...new Set([...roleSpecificSkills, ...companySkills])].slice(0, 12);
    const resumeSkillSet = new Set(resume.skills || []);
    const resumeTextLower = (resume.text || '').toLowerCase();

    const matched = [];
    const gaps = [];

    for (const sk of required) {
      if (resumeSkillSet.has(sk)) {
        matched.push(sk);
      } else {
        // Also check plain token presence for multi-word labels
        const parts = sk.toLowerCase().split(/[\s/()-]+/).filter(p => p.length >= 3);
        if (parts.some(p => resumeTextLower.includes(p))) matched.push(sk);
        else gaps.push(sk);
      }
    }

    // Score calculation: role-specific overlap weighs heavily!
    const roleMatched = roleSpecificSkills.filter(sk => matched.includes(sk)).length;
    const roleScore = roleSpecificSkills.length
      ? (roleMatched / roleSpecificSkills.length) * 100
      : null;

    const overallRatio = required.length ? (matched.length / required.length) : 0.4;
    let score = roleScore !== null
      ? Math.round(roleScore * 0.65 + overallRatio * 100 * 0.35)
      : Math.round(overallRatio * 100);

    // Bonus for sector/bucket alignment; penalty for clear non-overlap bucket mismatch
    const targetBuckets = detectBuckets(roleTitle ? `${roleTitle} ${roleDept}` : reqText);
    const resumeBuckets = resume.buckets || [];
    const bucketOverlap = targetBuckets.length
      ? targetBuckets.filter(b => resumeBuckets.includes(b)).length
      : 0;

    if (bucketOverlap > 0) score = Math.min(96, score + 14);
    if (targetBuckets.length && bucketOverlap === 0 && matched.length <= 1) {
      score = Math.min(score, 26);
    }

    // Experience level reality check
    const expNote = [];
    if (roleExp) {
      const minYrsM = roleExp.match(/(\d+)/);
      const minYrs = minYrsM ? parseInt(minYrsM[1], 10) : 0;
      const candYrsM = (resume.expLabel || '').match(/(\d+(?:\.\d+)?)/);
      const candYrs = candYrsM ? parseFloat(candYrsM[1]) : (/fresher|intern|student/i.test(resume.expLabel || '') ? 0 : null);
      if (minYrs >= 5 && candYrs !== null && candYrs + 2 < minYrs) {
        score = Math.max(12, score - 18);
        expNote.push(`This role asks for ${roleExp}, while your resume reads as ${resume.expLabel}.`);
      } else if (minYrs >= 1 && candYrs !== null && candYrs >= minYrs) {
        score = Math.min(97, score + 6);
        expNote.push(`Your experience (${resume.expLabel}) meets the ${roleExp} benchmark.`);
      }
    }

    score = Math.max(5, Math.min(97, score));

    let tier, label, summary, recommendation;
    if (score >= 62) {
      tier = 'strong';
      label = 'Strong Fit — Good to Apply';
      summary = `Your resume aligns well with ${roleTitle || startup.name}'s core requirements (${matched.length} matching skill${matched.length === 1 ? '' : 's'}).`;
      recommendation = `Yes, apply directly! Lead your email with ${matched.slice(0, 3).join(', ')} and a concrete project or measurable outcome tied to ${startup.product || startup.name}.`;
    } else if (score >= 34) {
      tier = 'moderate';
      label = 'Moderate Fit — Worth Applying';
      summary = `You cover part of the stack for ${roleTitle || startup.name}, with a few skills missing or not clearly highlighted in your resume.`;
      recommendation = `Worth applying if you can bridge ${gaps.slice(0, 2).join(' & ') || 'the role specifics'} — emphasize transferable projects and check whether you meet the exact posting criteria.`;
    } else {
      tier = 'stretch';
      label = 'Stretch Role — Consider Upskilling / Another Role';
      summary = targetBuckets.length && bucketOverlap === 0
        ? `Your resume looks focused on a different track than ${roleTitle || startup.name}.`
        : `Few required skills for ${roleTitle || startup.name} appear in your resume right now.`;
      recommendation = gaps.length
        ? `Hold off on blindly applying unless you build/add proof of ${gaps.slice(0, 3).join(', ')}. Look for a closer-matching opening or intern/adjacent role first.`
        : `Check the full job description carefully and tailor your resume with relevant projects before submitting.`;
    }

    if (expNote.length) recommendation = `${expNote.join(' ')} ${recommendation}`;

    return {
      score,
      tier,
      label,
      matched: matched.slice(0, 8),
      gaps: gaps.slice(0, 6),
      summary,
      recommendation,
      roleTitle: roleTitle || (startup.roles || 'Engineering Role').split(/[,;/]+/)[0].trim(),
    };
  }

  /* ---- Tailored Email / Cover-Note Builder ---- */
  function buildTailoredEmail({ resume, startup, targetRole, fit, recipientType, ceoName, applyEmail, ceoEmail }) {
    const roleLabel = targetRole?.title
      || (startup.roles || 'Engineering Role').split(/[,;/]+/)[0].trim()
      || 'Engineering Role';

    const greetingName = recipientType === 'ceo' && ceoName
      ? ceoName.split(/[/(]/)[0].trim()
      : `${startup.name} Hiring Team`;

    const toEmail = recipientType === 'ceo' ? (ceoEmail || '') : (applyEmail || '');
    const subject = `Application for ${roleLabel} — ${resume?.name ? `${resume.name} | ` : ''}${startup.name}`;

    const matchedList = (fit?.matched && fit.matched.length)
      ? fit.matched.slice(0, 4).join(', ')
      : ((resume?.skills && resume.skills.length) ? resume.skills.slice(0, 4).join(', ') : (startup.skills || []).slice(0, 3).join(', '));

    const introParts = [];
    if (resume?.expLabel) introParts.push(resume.expLabel);
    if (resume?.education) introParts.push(`${resume.education} graduate/student`);
    const bgLine = introParts.length ? ` (${introParts.join(', ')})` : '';

    const valuePara = matchedList
      ? `My background${bgLine} includes hands-on work with ${matchedList}, which maps closely to ${startup.name}'s work on ${startup.product || startup.tagline}.`
      : `I am excited about ${startup.name}'s work on ${startup.product || startup.tagline} and would love to contribute to your team.`;

    const gapLine = (fit?.tier === 'moderate' && fit.gaps?.length)
      ? ` I am also actively ramping up on ${fit.gaps.slice(0, 2).join(' and ')} to hit the ground running.`
      : '';

    const signOffMeta = [
      resume?.phone || '',
      resume?.email || '',
      resume?.linkedin || '',
      resume?.github || '',
    ].filter(Boolean).join(' | ');

    const bodyLines = [
      `Hi ${greetingName},`,
      '',
      `I am writing to apply for the ${roleLabel} opportunity at ${startup.name}.`,
      '',
      `${valuePara}${gapLine}`,
      '',
      recipientType === 'ceo'
        ? `I know how fast early deep-tech teams move — I'd really appreciate 10 minutes to share how my work aligns with your roadmap. I have attached my resume (${resume?.fileName || 'PDF'}) for reference.`
        : `I have attached my resume (${resume?.fileName || 'PDF'}) for your review and would be glad to share project demos or discuss how I can contribute.`,
      '',
      'Best regards,',
      resume?.name || '[Your Name]',
      signOffMeta || '[Phone | LinkedIn | GitHub]',
    ];

    return {
      toEmail,
      subject,
      body: bodyLines.join('\n'),
      mailtoHref: `mailto:${toEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`,
    };
  }

  /* ---- Export public helpers ---- */
  window.ResumeApply = {
    getStoredResume,
    saveResume,
    clearResume,
    parseResumeFile,
    extractResumeProfile,
    evaluateFit,
    buildTailoredEmail,
  };
})();

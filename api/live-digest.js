import { get, list } from '@vercel/blob';
import { keysEqual, signUnsubscribeToken } from './_session.js';

// Vercel Serverless Function: /api/live-digest
// 1. GET /api/live-digest?state=...&interest=...
//    Returns real-time live openings fetched from official ATS APIs/pages
//    (Ashby, Workable, Keka, Tonbo) enriched with verified Government Funding
//    badges & scheme details.
// 2. POST /api/live-digest (owner-only via ADMIN_EXPORT_KEY)
//    Sends personalized real-time live job digest emails (including Government
//    Funding details) to all consented subscribers via Resend API when
//    RESEND_API_KEY is configured. Honestly reports `configured: false` if not.

const FETCH_TIMEOUT_MS = 6500;

const COMPANY_META = {
  ka_sarvam: { name: 'Sarvam AI', state: 'Karnataka', email: '', boardUrl: 'https://www.sarvam.ai/careers', govt: null },
  ka_exponent: { name: 'Exponent Energy', state: 'Karnataka', email: '', boardUrl: 'https://apply.workable.com/exponent-energy/', govt: null },
  ka2_tonbo: { name: 'Tonbo Imaging', state: 'Karnataka', email: 'comsec@tonboimaging.com', boardUrl: 'https://tonboimaging.com/defense/careers/', govt: 'Govt Funded · iDEX (MoD), Exim Bank' },
  solinas: { name: 'Solinas Integrity', state: 'Tamil Nadu', email: 'divanshu@solinas.in', boardUrl: 'https://solinas.keka.com/careers/', govt: null },
  ka_satsure: { name: 'SatSure', state: 'Karnataka', email: '', boardUrl: 'https://satsure.keka.com/careers/', govt: 'Govt Funded · Antariksh VC Fund (IN-SPACe / SIDBI)' },
  ka_atimotors: { name: 'Ati Motors', state: 'Karnataka', email: '', boardUrl: 'https://atirobotics.keka.com/careers/', govt: null },
  ts_perceptyne: { name: 'Perceptyne', state: 'Telangana', email: '', boardUrl: 'https://perceptyne.keka.com/careers/', govt: null },
  kl_eyerov: { name: 'EyeROV (IROV Tech)', state: 'Kerala', email: 'careers@eyerov.com', boardUrl: 'https://eyerov.keka.com/careers/', govt: 'Govt Funded · iDEX (MoD), NIDHI Seed (DST), KSUM' },
  ka4_pandorum: { name: 'Pandorum Technologies', state: 'Karnataka', email: '', boardUrl: 'https://pandorum.keka.com/careers/', govt: 'Govt Funded · BIRAC (DBT)' },
};

const KEKA_BOARDS = [
  ['solinas', 'solinas.keka.com', '0561f1f1-779a-45bd-9567-c63bd7dc17a0', 'Chennai'],
  ['ka_satsure', 'satsure.keka.com', '350ad025-b87c-4c10-940f-8f95377d5133', 'Bengaluru'],
  ['ka_atimotors', 'atirobotics.keka.com', 'c7f7ce43-82bf-4775-a871-b52972303473', 'Bengaluru'],
  ['ts_perceptyne', 'perceptyne.keka.com', '33e86942-2385-482f-892e-6ece47db0ecf', 'Hyderabad'],
  ['kl_eyerov', 'eyerov.keka.com', '9a2a7c2f-19a1-4155-8d06-fc3fe8792057', 'Kochi'],
  ['ka4_pandorum', 'pandorum.keka.com', '65e3db47-a87a-47d3-a304-b62feab6fb21', 'Bengaluru'],
];

const INTEREST_KEYWORDS = {
  'Embedded / Firmware': /embed|firmware|rtos|stm32|mcu|microcontroller|bsp|driver|c\+\+|iot|hardware|control/i,
  'Hardware / PCB / RF': /hardware|pcb|rf|antenna|radar|power|analog|electrical|electronics|electro|mech|cad|test/i,
  'FPGA / ASIC / VLSI': /fpga|asic|vlsi|rtl|verilog|silicon|chip|soc|verification|semiconductor|dsp/i,
  'AI / ML / GenAI': /\bai\b|\bml\b|machine learning|llm|genai|deep learning|vision|data|research|nlp|voice|speech|model/i,
  'Robotics / Drones / Space': /robot|drone|uav|ros|slam|navigation|space|sat|gnss|autonom|actuator|motion|aerospace|mechatron/i,
  'EV / Power Electronics / Mech': /\bev\b|battery|bms|charger|power|thermal|inverter|motor|mech|manufacturing|quality|supply/i,
  'Biotech / Quantum / Materials': /bio|cell|tissue|clinical|assay|molecular|quantum|material|lab|pharma|regulatory|qa/i,
  'Student / Fresher / Intern': /intern|trainee|graduate|fresher|associate|junior|engineer i\b/i,
};

function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function cleanText(str) {
  return String(str || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

async function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...opts,
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FindYourStartupBot/1.0)', ...(opts.headers || {}) },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAllLiveRoles() {
  const tasks = [
    fetchWithTimeout('https://api.ashbyhq.com/posting-api/job-board/sarvam')
      .then((r) => r.json())
      .then((d) => ['ka_sarvam', (d?.jobs || []).filter((j) => j && j.isListed !== false && j.title).map((j) => ({
        title: cleanText(j.title), location: cleanText(j.location || 'Bengaluru'), dept: cleanText(j.department || ''),
        url: j.jobUrl || j.applyUrl || 'https://www.sarvam.ai/careers',
      }))]),
    fetchWithTimeout('https://apply.workable.com/api/v1/widget/accounts/exponent-energy')
      .then((r) => r.json())
      .then((d) => ['ka_exponent', (d?.jobs || []).filter((j) => j && j.title).map((j) => ({
        title: cleanText(j.title), location: cleanText(j.city || j.state || 'Bengaluru'), dept: cleanText(j.department || ''),
        url: j.shortlink || j.url || 'https://apply.workable.com/exponent-energy/',
      }))]),
    fetchWithTimeout('https://tonboimaging.com/defense/careers/')
      .then((r) => r.text())
      .then((html) => {
        const clean = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ');
        const hs = [...clean.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)].map((m) => cleanText(m[1].replace(/<[^>]+>/g, '')));
        const seen = new Set();
        const out = [];
        for (const h of hs) {
          if (!/actively hiring/i.test(h)) continue;
          const title = cleanText(h.replace(/\|?\s*actively hiring\s*\|?/gi, '').replace(/\|+$/g, ''));
          if (title.length < 3 || seen.has(title.toLowerCase())) continue;
          seen.add(title.toLowerCase());
          out.push({ title, location: 'Bengaluru', dept: 'Tonbo Careers', url: 'https://tonboimaging.com/defense/careers/' });
        }
        return ['ka2_tonbo', out];
      }),
    ...KEKA_BOARDS.map(([id, host, uuid, city]) =>
      fetchWithTimeout(`https://${host}/careers/api/embedjobs/default/active/${uuid}`, { headers: { Accept: 'application/json' } })
        .then((r) => r.json())
        .then((d) => [id, (Array.isArray(d) ? d : []).filter((j) => j && j.title).map((j) => ({
          title: cleanText(j.title),
          location: cleanText(j.jobLocations?.[0]?.city || j.jobLocations?.[0]?.name || city),
          dept: cleanText(j.departmentName || ''),
          url: j.id ? `https://${host}/careers/jobdetails/${j.id}` : `https://${host}/careers/`,
        }))])
    ),
  ];

  const results = await Promise.allSettled(tasks);
  const roles = [];
  const syncedBoards = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    const [id, listRoles] = r.value;
    const meta = COMPANY_META[id];
    if (!meta || !Array.isArray(listRoles) || !listRoles.length) continue;
    syncedBoards.push(id);
    for (const role of listRoles) {
      roles.push({
        companyId: id,
        company: meta.name,
        state: meta.state,
        govt: meta.govt,
        hiringEmail: meta.email,
        title: role.title,
        location: role.location,
        dept: role.dept,
        url: role.url || meta.boardUrl,
      });
    }
  }
  return { roles, syncedBoards };
}

function matchRolesForPreference(allRoles, statePref, interest) {
  const st = String(statePref || 'All South India').trim();
  const stateFiltered = (st && st !== 'All South India' && st !== 'all')
    ? allRoles.filter((r) => r.state === st)
    : allRoles;

  const base = stateFiltered.length ? stateFiltered : allRoles;
  const rx = INTEREST_KEYWORDS[interest];
  let matched = rx ? base.filter((r) => rx.test(`${r.title} ${r.dept} ${r.company}`)) : base;
  if (!matched.length) matched = base;
  // Prioritize government-funded startups first inside digest
  matched.sort((a, b) => (b.govt ? 1 : 0) - (a.govt ? 1 : 0) || a.company.localeCompare(b.company));
  return { roles: matched.slice(0, 25), totalMatched: matched.length, stateFallback: stateFiltered.length === 0 };
}

function buildEmailHtml(sub, roles, updatedAt, unsubUrl) {
  const rows = roles.map((r) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e2e8f0">
        <div style="font-size:14px;font-weight:700;color:#0f172a">${escHtml(r.title)}</div>
        <div style="font-size:12px;color:#475569;margin-top:2px">
          <strong>${escHtml(r.company)}</strong> · ${escHtml(r.location)} (${escHtml(r.state)})${r.dept ? ` · ${escHtml(r.dept)}` : ''}
        </div>
        ${r.govt ? `<div style="display:inline-block;margin-top:4px;padding:2px 7px;border-radius:999px;background:#d1fae5;color:#065f46;font-size:11px;font-weight:700">🏛 ${escHtml(r.govt)}</div>` : ''}
        <div style="margin-top:6px;font-size:12px">
          <a href="${escHtml(r.url)}" style="color:#1d4ed8;font-weight:700;text-decoration:none">Apply on Official Board ↗</a>
          ${r.hiringEmail ? ` &nbsp;·&nbsp; <a href="mailto:${escHtml(r.hiringEmail)}" style="color:#065f46;text-decoration:none">${escHtml(r.hiringEmail)}</a>` : ''}
        </div>
      </td>
    </tr>
  `).join('');

  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a">
      <h2 style="margin:0 0 6px;font-size:20px">Find Your Startup — Live Hiring Digest</h2>
      <p style="margin:0 0 14px;font-size:13px;color:#475569">
        Hi ${escHtml(sub.name || 'Builder')}, here are <strong>${roles.length} real-time openings</strong> pulled directly from official deep-tech career boards
        for <strong>${escHtml(sub.interest || 'All Roles')}</strong> · <strong>${escHtml(sub.state || 'All South India')}</strong>.
        Government-funded startups are highlighted in green.
      </p>
      <table style="width:100%;border-collapse:collapse">${rows}</table>
      <p style="margin:18px 0 6px;font-size:12px;color:#64748b">
        Synced live at ${escHtml(updatedAt)} · Explore all 355 deep-tech startups &amp; companies at
        <a href="https://find-your-startup.vercel.app" style="color:#1d4ed8">find-your-startup.vercel.app</a>.
      </p>
      ${unsubUrl ? `<p style="margin:6px 0 0;font-size:11px;color:#64748b">No longer want these alerts? <a href="${escHtml(unsubUrl)}" style="color:#475569;text-decoration:underline">Unsubscribe</a></p>` : ''}
    </div>
  `;
}

async function listSubscribers() {
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix: 'subscribers/', limit: 1000, cursor });
    for (const b of page.blobs) {
      try {
        const obj = await get(b.pathname, { access: 'private', useCache: false });
        if (obj?.statusCode === 200 && obj.stream) {
          const rec = JSON.parse(await new Response(obj.stream).text());
          if (rec?.email && rec.consent === true && rec.confirmed === true) out.push(rec);
        }
      } catch { /* skip unreadable blob */ }
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const resendKey = process.env.RESEND_API_KEY || '';
  const fromEmail = process.env.DIGEST_FROM_EMAIL || 'Find Your Startup <onboarding@resend.dev>';

  try {
    if (req.method === 'GET') {
      const statePref = String(req.query?.state || 'All South India');
      const interest = String(req.query?.interest || '');
      const { roles: allRoles, syncedBoards } = await fetchAllLiveRoles();
      const { roles, totalMatched, stateFallback } = matchRolesForPreference(allRoles, statePref, interest);
      const updatedAt = new Date().toISOString();
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900');
      return res.status(200).json({
        ok: true,
        updatedAt,
        emailDeliveryConfigured: Boolean(resendKey),
        syncedBoards,
        totalLive: allRoles.length,
        totalMatched,
        stateFallback,
        govtCount: roles.filter((r) => Boolean(r.govt)).length,
        roles,
      });
    }

    if (req.method === 'POST') {
      const expectedKey = process.env.ADMIN_EXPORT_KEY || '';
      const providedKey = req.headers['x-admin-key'] || '';
      if (!keysEqual(providedKey, expectedKey)) {
        return res.status(401).json({ ok: false, error: 'Unauthorized — valid admin key required.' });
      }
      if (!resendKey) {
        return res.status(503).json({
          ok: false,
          configured: false,
          error: 'Email delivery is not configured yet. Add RESEND_API_KEY (and optional DIGEST_FROM_EMAIL) in Vercel Project Settings → Environment Variables to send real-time emails to subscribers.',
        });
      }

      const { roles: allRoles, syncedBoards } = await fetchAllLiveRoles();
      const subscribers = await listSubscribers();
      const updatedAt = new Date().toISOString();
      const sent = [];
      const failed = [];

      const siteOrigin = String(process.env.SITE_URL || 'https://find-your-startup.vercel.app').replace(/\/+$/, '');
      for (const sub of subscribers) {
        const { roles } = matchRolesForPreference(allRoles, sub.state, sub.interest);
        if (!roles.length) continue;
        const unsubToken = signUnsubscribeToken(sub.email);
        const unsubUrl = `${siteOrigin}/api/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
        const subject = `Find Your Startup: ${roles.length} Live Deep-Tech Jobs (${sub.state || 'South India'})`;
        const html = buildEmailHtml(sub, roles, updatedAt, unsubUrl);
        const text = [
          ...roles.map((r) => `${r.title} — ${r.company} (${r.location})${r.govt ? ` [${r.govt}]` : ''}\n${r.url}${r.hiringEmail ? ` | ${r.hiringEmail}` : ''}`),
          `Unsubscribe: ${unsubUrl}`,
        ].join('\n\n');

        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: fromEmail,
            to: [sub.email],
            subject,
            html,
            text,
            headers: {
              'List-Unsubscribe': `<${unsubUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          }),
        });
        if (resp.ok) sent.push(sub.email);
        else failed.push({ email: sub.email, status: resp.status, body: await resp.text().catch(() => '') });
      }

      return res.status(200).json({
        ok: true,
        configured: true,
        updatedAt,
        syncedBoards,
        totalLive: allRoles.length,
        subscriberCount: subscribers.length,
        sentCount: sent.length,
        failedCount: failed.length,
        ...(failed.length ? { failed } : {}),
      });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: 'Digest service error' });
  }
}

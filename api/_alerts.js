// Pure, dependency-injected weekly job alerts engine.
// Shared by /api/live-digest, /api/weekly-alerts, and mock-provider tests.
// Contains zero Node-only or @vercel/blob imports so it runs identically in
// Vercel Functions and browser ES-module tests.

export const FETCH_TIMEOUT_MS = 6500;
export const WINDOW_DAYS = 7;
export const SCHEDULE_CRON = '0 9 * * 1'; // Every Monday at 09:00 IST
export const SCHEDULE_TZ = 'Asia/Kolkata';
export const SCHEDULE_LABEL = 'Every Monday at 9:00 AM IST';
export const SCHEDULE_NAME = 'weekly-job-alerts';

export const COMPANY_META = {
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

export const KEKA_BOARDS = [
  ['solinas', 'solinas.keka.com', '0561f1f1-779a-45bd-9567-c63bd7dc17a0', 'Chennai'],
  ['ka_satsure', 'satsure.keka.com', '350ad025-b87c-4c10-940f-8f95377d5133', 'Bengaluru'],
  ['ka_atimotors', 'atirobotics.keka.com', 'c7f7ce43-82bf-4775-a871-b52972303473', 'Bengaluru'],
  ['ts_perceptyne', 'perceptyne.keka.com', '33e86942-2385-482f-892e-6ece47db0ecf', 'Hyderabad'],
  ['kl_eyerov', 'eyerov.keka.com', '9a2a7c2f-19a1-4155-8d06-fc3fe8792057', 'Kochi'],
  ['ka4_pandorum', 'pandorum.keka.com', '65e3db47-a87a-47d3-a304-b62feab6fb21', 'Bengaluru'],
];

export const INTEREST_KEYWORDS = {
  'Embedded / Firmware': /embed|firmware|rtos|stm32|mcu|microcontroller|bsp|driver|c\+\+|iot|hardware|control/i,
  'Hardware / PCB / RF': /hardware|pcb|rf|antenna|radar|power|analog|electrical|electronics|electro|mech|cad|test/i,
  'FPGA / ASIC / VLSI': /fpga|asic|vlsi|rtl|verilog|silicon|chip|soc|verification|semiconductor|dsp/i,
  'AI / ML / GenAI': /\bai\b|\bml\b|machine learning|llm|genai|deep learning|vision|data|research|nlp|voice|speech|model/i,
  'Robotics / Drones / Space': /robot|drone|uav|ros|slam|navigation|space|sat|gnss|autonom|actuator|motion|aerospace|mechatron/i,
  'EV / Power Electronics / Mech': /\bev\b|battery|bms|charger|power|thermal|inverter|motor|mech|manufacturing|quality|supply/i,
  'Biotech / Quantum / Materials': /bio|cell|tissue|clinical|assay|molecular|quantum|material|lab|pharma|regulatory|qa/i,
  'Student / Fresher / Intern': /intern|trainee|graduate|fresher|associate|junior|engineer i\b/i,
};

export function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function cleanText(str) {
  return String(str || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export function maskEmail(email) {
  const s = String(email || '').trim();
  const [local, domain] = s.split('@');
  if (!local || !domain) return s;
  const shown = local.length <= 2 ? local[0] : local.slice(0, 2);
  return `${shown}***@${domain}`;
}

export function normalizeUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    const u = new URL(raw);
    u.hash = '';
    const keepParams = new URLSearchParams();
    for (const [k, v] of u.searchParams.entries()) {
      if (/^utm_/i.test(k) || k === 'ref' || k === 'source') continue;
      keepParams.append(k, v);
    }
    u.search = keepParams.toString();
    return u.toString().replace(/\/+$/, '').toLowerCase();
  } catch {
    return raw.replace(/\/+$/, '').toLowerCase();
  }
}

export function parseDateIso(val) {
  if (!val) return null;
  const s = String(val).trim();
  if (!s) return null;
  const ms = Date.parse(s);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString();
}

export function formatPostingDate(iso) {
  if (!iso) return 'Posting date unknown';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return 'Posting date unknown';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: SCHEDULE_TZ,
  });
}

// Compute the next Monday 09:00 Asia/Kolkata (UTC+05:30, no DST).
export function getNextScheduledDelivery(now = new Date()) {
  const istOffsetMs = (5 * 60 + 30) * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);
  const dow = istNow.getUTCDay(); // 0=Sun, 1=Mon, ...
  let daysAhead = (1 - dow + 7) % 7;
  const candidate = new Date(Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    istNow.getUTCDate() + daysAhead,
    9, 0, 0, 0
  ));
  // If today is Monday at or past 09:00 IST, jump to next Monday.
  if (candidate.getTime() <= istNow.getTime()) {
    candidate.setUTCDate(candidate.getUTCDate() + 7);
  }
  const utcMs = candidate.getTime() - istOffsetMs;
  const utcDate = new Date(utcMs);
  const display = utcDate.toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: SCHEDULE_TZ,
  }) + ' IST';
  return {
    iso: utcDate.toISOString(),
    display,
    cron: SCHEDULE_CRON,
    timezone: SCHEDULE_TZ,
    label: SCHEDULE_LABEL,
  };
}

// Stable ISO week key (e.g. "2026-W53") in IST for retry deduplication.
export function getWeekKey(date = new Date()) {
  const istOffsetMs = (5 * 60 + 30) * 60 * 1000;
  const d = new Date(date.getTime() + istOffsetMs);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((target - yearStart) / 86400000) + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

async function fetchWithTimeout(url, opts = {}, fetchImpl = fetch) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, {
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

export function isExpiredListing(raw, now = new Date()) {
  if (!raw || typeof raw !== 'object') return true;
  if (raw.isListed === false || raw.expired === true || raw.isExpired === true || raw.isActive === false) return true;
  const status = String(raw.status || '').trim().toLowerCase();
  if (status && /^(closed|expired|filled|inactive|draft|archived|removed)$/.test(status)) return true;
  const endCandidate = raw.closingDate || raw.validThrough || raw.expiresAt || raw.deadline || null;
  if (endCandidate) {
    const endIso = parseDateIso(endCandidate);
    if (endIso && Date.parse(endIso) < now.getTime()) return true;
  }
  return false;
}

export async function fetchAllLiveRoles(fetchImpl = fetch, now = new Date()) {
  const tasks = [
    fetchWithTimeout('https://api.ashbyhq.com/posting-api/job-board/sarvam', {}, fetchImpl)
      .then((r) => r.json())
      .then((d) => ['ka_sarvam', (d?.jobs || []).filter((j) => j && j.title).map((j) => ({
        title: cleanText(j.title),
        location: cleanText(j.location || 'Bengaluru'),
        dept: cleanText(j.department || ''),
        url: j.jobUrl || j.applyUrl || 'https://www.sarvam.ai/careers',
        postedAt: parseDateIso(j.publishedAt),
        expired: isExpiredListing(j, now),
        sourceType: 'ashby',
      }))]),
    fetchWithTimeout('https://apply.workable.com/api/v1/widget/accounts/exponent-energy', {}, fetchImpl)
      .then((r) => r.json())
      .then((d) => ['ka_exponent', (d?.jobs || []).filter((j) => j && j.title).map((j) => ({
        title: cleanText(j.title),
        location: cleanText(j.city || j.state || 'Bengaluru'),
        dept: cleanText(j.department || ''),
        url: j.shortlink || j.url || 'https://apply.workable.com/exponent-energy/',
        postedAt: parseDateIso(j.published_on || j.created_at),
        expired: isExpiredListing(j, now),
        sourceType: 'workable',
      }))]),
    fetchWithTimeout('https://tonboimaging.com/defense/careers/', {}, fetchImpl)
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
          out.push({
            title,
            location: 'Bengaluru',
            dept: 'Tonbo Careers',
            url: 'https://tonboimaging.com/defense/careers/',
            postedAt: null, // HTML page exposes no reliable posting date
            expired: false,
            sourceType: 'html',
          });
        }
        return ['ka2_tonbo', out];
      }),
    ...KEKA_BOARDS.map(([id, host, uuid, city]) =>
      fetchWithTimeout(`https://${host}/careers/api/embedjobs/default/active/${uuid}`, { headers: { Accept: 'application/json' } }, fetchImpl)
        .then((r) => r.json())
        .then((d) => [id, (Array.isArray(d) ? d : []).filter((j) => j && j.title).map((j) => ({
          title: cleanText(j.title),
          location: cleanText(j.jobLocations?.[0]?.city || j.jobLocations?.[0]?.name || city),
          dept: cleanText(j.departmentName || ''),
          url: j.id ? `https://${host}/careers/jobdetails/${j.id}` : `https://${host}/careers/`,
          postedAt: parseDateIso(j.publishedOn || j.postedDate || j.createdOn),
          expired: isExpiredListing(j, now),
          sourceType: 'keka',
        }))])
    ),
  ];

  const results = await Promise.allSettled(tasks);
  const roles = [];
  const syncedBoards = [];
  const boardErrors = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') {
      boardErrors.push(String(r.reason?.message || r.reason || 'fetch error'));
      continue;
    }
    const [id, listRoles] = r.value;
    const meta = COMPANY_META[id];
    if (!meta || !Array.isArray(listRoles)) continue;
    if (listRoles.length) syncedBoards.push(id);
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
        postedAt: role.postedAt || null,
        expired: Boolean(role.expired),
        sourceType: role.sourceType || 'unknown',
      });
    }
  }
  return { roles, syncedBoards, boardErrors };
}

function makeDedupeKey(role) {
  const companyId = String(role.companyId || role.company || '').trim().toLowerCase();
  const title = cleanText(role.title || '').toLowerCase();
  const loc = cleanText(role.location || '').toLowerCase();
  const normUrl = normalizeUrl(role.url);
  // Treat company board root URLs as non-unique so two distinct roles on Tonbo stay distinct
  const isGenericBoard = !normUrl || /\/careers\/?$/.test(normUrl) || /\/jobs\/?$/.test(normUrl);
  if (normUrl && !isGenericBoard) return `url:${normUrl}`;
  return `key:${companyId}|${title}|${loc}`;
}

export function filterFreshDeduplicatedRoles(allRoles, {
  now = new Date(),
  windowDays = WINDOW_DAYS,
  includeUnknownDates = true,
} = {}) {
  const nowMs = now.getTime();
  const cutoffMs = nowMs - windowDays * 86400000;
  const maxFutureMs = nowMs + 86400000; // allow minor clock skew / TZ offset

  const seen = new Set();
  const out = [];
  let expiredExcluded = 0;
  let duplicatesRemoved = 0;
  let staleExcluded = 0;
  let freshCount = 0;
  let unknownDateCount = 0;

  for (const r of (Array.isArray(allRoles) ? allRoles : [])) {
    if (!r || !cleanText(r.title)) continue;
    if (isExpiredListing(r, now)) {
      expiredExcluded += 1;
      continue;
    }

    const dedupeKey = makeDedupeKey(r);
    if (seen.has(dedupeKey)) {
      duplicatesRemoved += 1;
      continue;
    }
    seen.add(dedupeKey);

    const postedIso = parseDateIso(r.postedAt);
    if (postedIso) {
      const postedMs = Date.parse(postedIso);
      if (postedMs < cutoffMs || postedMs > maxFutureMs) {
        staleExcluded += 1;
        continue;
      }
      freshCount += 1;
      out.push({
        ...r,
        title: cleanText(r.title),
        location: cleanText(r.location || r.state || 'India'),
        postedAt: postedIso,
        dateStatus: 'fresh',
        postingDateLabel: formatPostingDate(postedIso),
      });
    } else {
      if (!includeUnknownDates) {
        staleExcluded += 1;
        continue;
      }
      unknownDateCount += 1;
      out.push({
        ...r,
        title: cleanText(r.title),
        location: cleanText(r.location || r.state || 'India'),
        postedAt: null,
        dateStatus: 'unknown',
        postingDateLabel: 'Posting date unknown',
      });
    }
  }

  // Sort: fresh (newest first) -> unknown date; Govt-funded first within same bucket/day
  out.sort((a, b) => {
    const aFresh = a.dateStatus === 'fresh' ? 1 : 0;
    const bFresh = b.dateStatus === 'fresh' ? 1 : 0;
    if (bFresh !== aFresh) return bFresh - aFresh;
    if (aFresh && bFresh && a.postedAt !== b.postedAt) {
      return Date.parse(b.postedAt) - Date.parse(a.postedAt);
    }
    const govtDiff = (b.govt ? 1 : 0) - (a.govt ? 1 : 0);
    if (govtDiff !== 0) return govtDiff;
    return String(a.company || '').localeCompare(String(b.company || ''))
      || String(a.title || '').localeCompare(String(b.title || ''));
  });

  return {
    roles: out,
    stats: {
      totalInput: Array.isArray(allRoles) ? allRoles.length : 0,
      expiredExcluded,
      duplicatesRemoved,
      staleExcluded,
      freshCount,
      unknownDateCount,
      includedTotal: out.length,
    },
  };
}

export function matchRolesForPreference(filteredRoles, statePref, interest, { limit = 25 } = {}) {
  const st = String(statePref || 'All South India').trim();
  const stateFiltered = (st && st !== 'All South India' && st !== 'all')
    ? filteredRoles.filter((r) => String(r.state || '').trim() === st)
    : filteredRoles;

  const rx = INTEREST_KEYWORDS[interest];
  const matched = rx
    ? stateFiltered.filter((r) => rx.test(`${r.title} ${r.dept || ''}`))
    : stateFiltered;

  return {
    roles: matched.slice(0, limit),
    totalMatched: matched.length,
    freshMatched: matched.filter((r) => r.dateStatus === 'fresh').length,
    unknownDateMatched: matched.filter((r) => r.dateStatus === 'unknown').length,
  };
}

export function buildWeeklyDigestEmail({
  sub,
  roles,
  generatedAt,
  unsubUrl = '',
  siteUrl = 'https://find-your-startup.vercel.app',
  windowDays = WINDOW_DAYS,
  isTest = false,
}) {
  const freshCount = roles.filter((r) => r.dateStatus === 'fresh').length;
  const unknownCount = roles.filter((r) => r.dateStatus === 'unknown').length;
  const stateLabel = sub.state || 'All South India';
  const roleLabel = sub.interest || 'All Roles';
  const subjectPrefix = isTest ? '[TEST] ' : '';
  const subject = `${subjectPrefix}Weekly Deep-Tech Jobs: ${roles.length} matching roles (${stateLabel})`;

  const rows = roles.map((r) => {
    const isUnknown = r.dateStatus !== 'fresh';
    const dateBadge = isUnknown
      ? `<span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700">⚠ Posting date unknown</span>`
      : `<span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#eff6ff;color:#1e40af;font-size:11px;font-weight:700">Posted ${escHtml(r.postingDateLabel || formatPostingDate(r.postedAt))}</span>`;
    return `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e2e8f0">
          <div style="font-size:14px;font-weight:700;color:#0f172a">${escHtml(r.title)}</div>
          <div style="font-size:12px;color:#475569;margin-top:3px">
            <strong>${escHtml(r.company)}</strong> · ${escHtml(r.location)} (${escHtml(r.state)})${r.dept ? ` · ${escHtml(r.dept)}` : ''}
          </div>
          <div style="margin-top:6px">
            ${dateBadge}
            ${r.govt ? `&nbsp;<span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#d1fae5;color:#065f46;font-size:11px;font-weight:700">🏛 ${escHtml(r.govt)}</span>` : ''}
          </div>
          <div style="margin-top:7px;font-size:12px">
            <a href="${escHtml(r.url)}" style="color:#1d4ed8;font-weight:700;text-decoration:none">Apply on Official Board ↗</a>
            ${r.hiringEmail ? ` &nbsp;·&nbsp; <a href="mailto:${escHtml(r.hiringEmail)}" style="color:#065f46;text-decoration:none">${escHtml(r.hiringEmail)}</a>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');

  const summaryBits = [`<strong>${freshCount}</strong> posted in the last ${windowDays} days`];
  if (unknownCount > 0) {
    summaryBits.push(`<strong>${unknownCount}</strong> with unknown posting date (clearly marked below)`);
  }

  const testBanner = isTest
    ? `<div style="margin:0 0 14px;padding:9px 12px;border-radius:8px;background:#fef3c7;border:1px solid #fcd34d;color:#92400e;font-size:12px;font-weight:700">TEST EMAIL — Sent only to the owner-specified recipient. Real subscribers were not emailed.</div>`
    : '';

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a">
      ${testBanner}
      <h2 style="margin:0 0 6px;font-size:20px">Find Your Startup — Weekly Job Alerts</h2>
      <p style="margin:0 0 12px;font-size:13px;color:#475569;line-height:1.5">
        Hi ${escHtml(sub.name || 'Builder')}, here are <strong>${roles.length}</strong> matching openings for
        <strong>${escHtml(roleLabel)}</strong> · <strong>${escHtml(stateLabel)}</strong>
        (${summaryBits.join('; ')}). Expired and duplicate listings are excluded.
      </p>
      <table style="width:100%;border-collapse:collapse">${rows}</table>
      <p style="margin:18px 0 6px;font-size:12px;color:#64748b">
        Generated ${escHtml(generatedAt)} · Explore South India deep-tech startups at
        <a href="${escHtml(siteUrl)}" style="color:#1d4ed8">find-your-startup.vercel.app</a>.
      </p>
      ${unsubUrl ? `<p style="margin:6px 0 0;font-size:11px;color:#64748b">No longer want weekly alerts? <a href="${escHtml(unsubUrl)}" style="color:#475569;text-decoration:underline">Unsubscribe</a></p>` : ''}
    </div>
  `;

  const textLines = [
    ...(isTest ? ['[TEST EMAIL] Sent only to the owner-specified recipient. Real subscribers were not emailed.', ''] : []),
    `Find Your Startup — Weekly Job Alerts (${roleLabel} · ${stateLabel})`,
    `${freshCount} posted in the last ${windowDays} days${unknownCount ? `, ${unknownCount} with unknown posting date` : ''}. Expired and duplicate listings excluded.`,
    '',
    ...roles.map((r) => [
      `${r.title} — ${r.company} (${r.location}, ${r.state})`,
      `Date: ${r.dateStatus === 'fresh' ? `Posted ${r.postingDateLabel || formatPostingDate(r.postedAt)}` : 'Posting date unknown'}`,
      ...(r.govt ? [`Backing: ${r.govt}`] : []),
      `Apply: ${r.url}${r.hiringEmail ? ` | ${r.hiringEmail}` : ''}`,
    ].join('\n')),
    '',
    `Explore: ${siteUrl}`,
    ...(unsubUrl ? [`Unsubscribe: ${unsubUrl}`] : []),
  ];

  const headers = unsubUrl ? {
    'List-Unsubscribe': `<${unsubUrl}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  } : {};

  return { subject, html, text: textLines.join('\n'), headers };
}

export function createResendProvider({ apiKey, fromEmail, fetchImpl = fetch }) {
  return {
    name: 'resend',
    configured: Boolean(apiKey),
    async send({ to, subject, html, text, headers }) {
      if (!apiKey) {
        return { ok: false, status: 503, error: 'RESEND_API_KEY is not configured' };
      }
      try {
        const resp = await fetchImpl('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: fromEmail,
            to: [to],
            subject,
            html,
            text,
            ...(headers && Object.keys(headers).length ? { headers } : {}),
          }),
        });
        if (!resp.ok) {
          const body = await resp.text().catch(() => '');
          return { ok: false, status: resp.status, error: body || `Resend HTTP ${resp.status}` };
        }
        const data = await resp.json().catch(() => ({}));
        return { ok: true, id: data?.id || null };
      } catch (err) {
        return { ok: false, status: 0, error: String(err?.message || err) };
      }
    },
  };
}

function safeKeyPart(v) {
  return String(v || '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64) || 'default';
}

export async function runWeeklyDigest({
  now = new Date(),
  executionId = '',
  source = 'manual',
  windowDays = WINDOW_DAYS,
  includeUnknownDates = true,
  siteUrl = 'https://find-your-startup.vercel.app',
  provider,
  store,
  fetchRoles,
  signUnsubscribe,
  hashSubscriberKey,
}) {
  const generatedAt = now.toISOString();
  const weekKey = getWeekKey(now);
  const periodKey = executionId ? `exec_${safeKeyPart(executionId)}` : `week_${safeKeyPart(weekKey)}`;
  const runId = `${generatedAt.replace(/[:.]/g, '-')}_${safeKeyPart(periodKey)}`;

  const { roles: rawRoles, syncedBoards, boardErrors } = await fetchRoles(now);
  const { roles: freshPool, stats } = filterFreshDeduplicatedRoles(rawRoles, {
    now,
    windowDays,
    includeUnknownDates,
  });

  const subscribers = await store.listConfirmedSubscribers();
  const results = [];
  let sentCount = 0;
  let skippedDuplicateCount = 0;
  let skippedNoMatchesCount = 0;
  let failedCount = 0;

  for (const sub of subscribers) {
    const email = String(sub.email || '').trim().toLowerCase();
    if (!email) continue;
    const subHash = hashSubscriberKey(email);
    const dedupePath = `deliveries/sent/${periodKey}/${subHash}.json`;

    // Idempotency guard: if this subscriber already succeeded for this execution/week, skip!
    const prior = await store.getJson(dedupePath);
    if (prior?.status === 'sent') {
      skippedDuplicateCount += 1;
      results.push({
        subscriberHash: subHash,
        maskedEmail: maskEmail(email),
        state: sub.state || 'All South India',
        interest: sub.interest || 'All Roles',
        status: 'skipped_duplicate',
        sentAt: prior.sentAt || null,
        messageId: prior.messageId || null,
      });
      continue;
    }

    const match = matchRolesForPreference(freshPool, sub.state, sub.interest);
    if (!match.roles.length) {
      skippedNoMatchesCount += 1;
      results.push({
        subscriberHash: subHash,
        maskedEmail: maskEmail(email),
        state: sub.state || 'All South India',
        interest: sub.interest || 'All Roles',
        roleCount: 0,
        status: 'skipped_no_matches',
      });
      continue;
    }

    const unsubToken = signUnsubscribe(email);
    const unsubUrl = `${siteUrl.replace(/\/+$/, '')}/api/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
    const msg = buildWeeklyDigestEmail({
      sub,
      roles: match.roles,
      generatedAt,
      unsubUrl,
      siteUrl,
      windowDays,
      isTest: false,
    });

    const outcome = await provider.send({
      to: email,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      headers: msg.headers,
    });

    if (outcome.ok) {
      sentCount += 1;
      await store.putJson(dedupePath, {
        status: 'sent',
        periodKey,
        executionId: executionId || null,
        sentAt: generatedAt,
        messageId: outcome.id || null,
        roleCount: match.roles.length,
      });
      // Update subscriber's lastDeliveredAt so UI status shows latest delivery.
      if (store.updateSubscriberDelivery) {
        await store.updateSubscriberDelivery(email, {
          lastDeliveredAt: generatedAt,
          lastDeliveryStatus: 'sent',
          lastDeliveryCount: match.roles.length,
        });
      }
      results.push({
        subscriberHash: subHash,
        maskedEmail: maskEmail(email),
        state: sub.state || 'All South India',
        interest: sub.interest || 'All Roles',
        roleCount: match.roles.length,
        freshCount: match.freshMatched,
        unknownDateCount: match.unknownDateMatched,
        status: 'sent',
        messageId: outcome.id || null,
      });
    } else {
      failedCount += 1;
      if (store.updateSubscriberDelivery) {
        await store.updateSubscriberDelivery(email, {
          lastDeliveryAttemptAt: generatedAt,
          lastDeliveryStatus: 'failed',
          lastDeliveryError: String(outcome.error || 'send failed').slice(0, 200),
        });
      }
      results.push({
        subscriberHash: subHash,
        maskedEmail: maskEmail(email),
        state: sub.state || 'All South India',
        interest: sub.interest || 'All Roles',
        roleCount: match.roles.length,
        status: 'failed',
        httpStatus: outcome.status || 0,
        error: String(outcome.error || 'send failed').slice(0, 240),
      });
    }
  }

  const runLog = {
    runId,
    source,
    executionId: executionId || null,
    periodKey,
    weekKey,
    provider: provider.name || 'unknown',
    generatedAt,
    windowDays,
    syncedBoards,
    boardErrors,
    filterStats: stats,
    subscriberCount: subscribers.length,
    sentCount,
    skippedDuplicateCount,
    skippedNoMatchesCount,
    failedCount,
    status: failedCount > 0 ? (sentCount > 0 ? 'partial' : 'failed') : 'ok',
    results,
  };

  await store.putJson(`deliveries/runs/${runId}.json`, runLog);
  await store.putJson('deliveries/latest.json', {
    runId,
    source,
    periodKey,
    status: runLog.status,
    generatedAt,
    subscriberCount: subscribers.length,
    sentCount,
    skippedDuplicateCount,
    skippedNoMatchesCount,
    failedCount,
    filterStats: stats,
    syncedBoards,
  });

  return runLog;
}

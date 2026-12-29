// Vercel Serverless Function: /api/live-roles
// Pulls REAL live openings directly from public ATS APIs & official career
// pages (Ashby, Workable, Keka & Tonbo) so job titles in the Hiring Hub match
// each startup's own website in real time.
// Cached at the Vercel edge for 15 min (s-maxage=900, stale-while-revalidate=3600).

const FETCH_TIMEOUT_MS = 6500;

async function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...opts,
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FindYourStartupBot/1.0)',
        ...(opts.headers || {}),
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function cleanText(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchSarvamAshby() {
  const res = await fetchWithTimeout('https://api.ashbyhq.com/posting-api/job-board/sarvam');
  const data = await res.json();
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const roles = jobs
    .filter((j) => j && j.isListed !== false && j.title)
    .map((j) => ({
      title: cleanText(j.title),
      location: cleanText(j.location || 'Bengaluru'),
      dept: cleanText(j.department || ''),
      url: j.jobUrl || j.applyUrl || 'https://www.sarvam.ai/careers',
    }));
  if (!roles.length) throw new Error('Empty Ashby response');
  return {
    boardUrl: 'https://www.sarvam.ai/careers',
    source: 'Live · Official Ashby API',
    liveSynced: true,
    totalCount: roles.length,
    roles,
  };
}

async function fetchExponentWorkable() {
  const res = await fetchWithTimeout('https://apply.workable.com/api/v1/widget/accounts/exponent-energy');
  const data = await res.json();
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const roles = jobs
    .filter((j) => j && j.title)
    .map((j) => ({
      title: cleanText(j.title),
      location: cleanText(j.city || j.state || 'Bengaluru'),
      dept: cleanText(j.department || ''),
      url: j.shortlink || j.url || 'https://apply.workable.com/exponent-energy/',
    }));
  if (!roles.length) throw new Error('Empty Workable response');
  return {
    boardUrl: 'https://apply.workable.com/exponent-energy/',
    source: 'Live · Official Workable API',
    liveSynced: true,
    totalCount: roles.length,
    roles,
  };
}

async function fetchKekaBoard(host, uuid, defaultCity) {
  const apiUrl = `https://${host}/careers/api/embedjobs/default/active/${uuid}`;
  const boardUrl = `https://${host}/careers/`;
  const res = await fetchWithTimeout(apiUrl, { headers: { Accept: 'application/json' } });
  const data = await res.json();
  const jobs = Array.isArray(data) ? data : [];
  const roles = jobs
    .filter((j) => j && j.title)
    .map((j) => {
      const loc = Array.isArray(j.jobLocations) && j.jobLocations[0]
        ? (j.jobLocations[0].city || j.jobLocations[0].name || defaultCity)
        : defaultCity;
      return {
        title: cleanText(j.title),
        location: cleanText(loc),
        dept: cleanText(j.departmentName || ''),
        exp: cleanText(j.experience || ''),
        url: j.id ? `https://${host}/careers/jobdetails/${j.id}` : boardUrl,
      };
    });
  if (!roles.length) throw new Error(`Empty Keka response: ${host}`);
  return {
    boardUrl,
    source: 'Live · Official Keka API',
    liveSynced: true,
    totalCount: roles.length,
    roles,
  };
}

async function fetchTonboCareers() {
  const res = await fetchWithTimeout('https://tonboimaging.com/defense/careers/');
  const html = await res.text();
  const clean = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ');
  const headings = [...clean.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)].map((m) =>
    cleanText(m[1].replace(/<[^>]+>/g, ''))
  );
  const roles = [];
  const seen = new Set();
  for (const h of headings) {
    if (!/actively hiring/i.test(h)) continue;
    const title = cleanText(h.replace(/\|?\s*actively hiring\s*\|?/gi, '').replace(/\|+$/g, ''));
    if (title.length < 3 || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());
    roles.push({
      title,
      location: 'Bengaluru',
      dept: 'Tonbo Careers',
      url: 'https://tonboimaging.com/defense/careers/',
    });
  }
  if (!roles.length) throw new Error('No active headings parsed');
  return {
    boardUrl: 'https://tonboimaging.com/defense/careers/',
    source: 'Live · Official Website',
    liveSynced: true,
    totalCount: roles.length,
    roles,
  };
}

const KEKA_BOARDS = [
  ['solinas', 'solinas.keka.com', '0561f1f1-779a-45bd-9567-c63bd7dc17a0', 'Chennai'],
  ['ka_satsure', 'satsure.keka.com', '350ad025-b87c-4c10-940f-8f95377d5133', 'Bengaluru'],
  ['ka_atimotors', 'atirobotics.keka.com', 'c7f7ce43-82bf-4775-a871-b52972303473', 'Bengaluru'],
  ['ts_perceptyne', 'perceptyne.keka.com', '33e86942-2385-482f-892e-6ece47db0ecf', 'Hyderabad'],
  ['kl_eyerov', 'eyerov.keka.com', '9a2a7c2f-19a1-4155-8d06-fc3fe8792057', 'Kochi'],
  ['ka4_pandorum', 'pandorum.keka.com', '65e3db47-a87a-47d3-a304-b62feab6fb21', 'Bengaluru'],
];

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const tasks = [
    fetchSarvamAshby().then((v) => ['ka_sarvam', v]),
    fetchExponentWorkable().then((v) => ['ka_exponent', v]),
    fetchTonboCareers().then((v) => ['ka2_tonbo', v]),
    ...KEKA_BOARDS.map(([id, host, uuid, city]) =>
      fetchKekaBoard(host, uuid, city).then((v) => [id, v])
    ),
  ];

  const results = await Promise.allSettled(tasks);

  const live = {};
  const errors = [];
  for (const r of results) {
    if (r.status === 'fulfilled') {
      const [id, payload] = r.value;
      live[id] = payload;
    } else {
      errors.push(String(r.reason?.message || r.reason || 'fetch error'));
    }
  }

  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
  return res.status(200).json({
    ok: true,
    updatedAt: new Date().toISOString(),
    syncedBoards: Object.keys(live),
    live,
    ...(errors.length ? { partialErrors: errors } : {}),
  });
}

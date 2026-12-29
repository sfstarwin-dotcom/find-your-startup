import crypto from 'node:crypto';
import { get, list, put } from '@vercel/blob';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

async function countPrefix(prefix) {
  let count = 0;
  let cursor;
  do {
    const page = await list({ prefix, limit: 1000, cursor });
    count += page.blobs.length;
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return count;
}

async function readTotalVisits() {
  try {
    const res = await get('stats/visits.json', { access: 'private', useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return 0;
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text);
    return Number(parsed?.totalVisits) || 0;
  } catch {
    return 0;
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const rawVid = String(body.vid || '').trim().slice(0, 120);
      if (rawVid && rawVid.length >= 6) {
        const hash = crypto.createHash('sha256').update(rawVid).digest('hex').slice(0, 20);
        // Unique visitor marker stored privately by anonymous hash (zero PII / no IP logged)
        await put(
          `unique/${hash}.json`,
          JSON.stringify({ h: hash, at: new Date().toISOString() }),
          { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }
        );
      }

      const prevVisits = await readTotalVisits();
      const totalVisits = prevVisits + 1;
      await put(
        'stats/visits.json',
        JSON.stringify({ totalVisits, updatedAt: new Date().toISOString() }),
        { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }
      );

      const [uniqueVisitors, subscribers] = await Promise.all([
        countPrefix('unique/'),
        countPrefix('subscribers/'),
      ]);

      return res.status(200).json({
        ok: true,
        totalVisits: Math.max(totalVisits, uniqueVisitors, 1),
        uniqueVisitors: Math.max(uniqueVisitors, 1),
        subscribers,
      });
    }

    if (req.method === 'GET') {
      const [totalVisits, uniqueVisitors, subscribers] = await Promise.all([
        readTotalVisits(),
        countPrefix('unique/'),
        countPrefix('subscribers/'),
      ]);
      return res.status(200).json({
        ok: true,
        totalVisits: Math.max(totalVisits, uniqueVisitors),
        uniqueVisitors,
        subscribers,
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: 'Analytics store unavailable', detail: String(err?.message || err) });
  }
}

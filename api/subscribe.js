import crypto from 'node:crypto';
import { get, list, put } from '@vercel/blob';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

function keysEqual(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided), 'utf-8');
  const b = Buffer.from(String(expected), 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function listAllBlobs(prefix) {
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix, limit: 1000, cursor });
    out.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop Excel/Sheets running it as a formula
  return `"${s.replace(/"/g, '""')}"`;
}

function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || String(req.headers['x-real-ip'] || '').trim() || req.socket?.remoteAddress || 'unknown';
}

// Shared rate limiter via Vercel Blob (works across serverless instances; hashes IPs so no raw IPs are stored)
async function checkRateLimit(bucket, req, maxAttempts = 10, windowMs = 10 * 60 * 1000) {
  const ipHash = crypto.createHash('sha256').update(`rl:${bucket}:${getClientIp(req)}`).digest('hex').slice(0, 20);
  const path = `ratelimit/${bucket}_${ipHash}.json`;
  const now = Date.now();
  try {
    let rec = null;
    try {
      const obj = await get(path, { access: 'private', useCache: false });
      if (obj?.statusCode === 200 && obj.stream) {
        rec = JSON.parse(await new Response(obj.stream).text());
      }
    } catch { /* first request in window */ }

    if (!rec || typeof rec.windowStart !== 'number' || now - rec.windowStart >= windowMs) {
      rec = { count: 1, windowStart: now };
    } else {
      rec = { count: (Number(rec.count) || 0) + 1, windowStart: rec.windowStart };
    }

    await put(path, JSON.stringify(rec), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });

    if (rec.count > maxAttempts) {
      const retryAfterSec = Math.max(1, Math.ceil((rec.windowStart + windowMs - now) / 1000));
      return { allowed: false, retryAfterSec };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch (err) {
    console.error('Rate limit check error:', err);
    return { allowed: true, retryAfterSec: 0 };
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    // Public opt-in signup (explicit consent required)
    if (req.method === 'POST') {
      const rl = await checkRateLimit('subscribe', req, 10, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfterSec));
        return res.status(429).json({ error: 'Too many subscription attempts. Please try again in a few minutes.' });
      }
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase().slice(0, 140);
      const name = String(body.name || '').trim().slice(0, 80);
      const interest = String(body.interest || '').trim().slice(0, 80);
      const statePref = String(body.state || 'All South India').trim().slice(0, 50);
      const vid = String(body.vid || '').trim().slice(0, 80);
      const consent = body.consent === true;

      if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (!consent) {
        return res.status(400).json({ error: 'Please check the consent box to subscribe.' });
      }

      const emailHash = crypto.createHash('sha256').update(email).digest('hex').slice(0, 20);
      const record = {
        name,
        email,
        interest,
        state: statePref,
        visitorId: vid,
        consent: true,
        joinedAt: new Date().toISOString(),
      };

      await put(
        `subscribers/${emailHash}.json`,
        JSON.stringify(record),
        { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }
      );

      const all = await listAllBlobs('subscribers/');
      return res.status(200).json({ ok: true, count: all.length });
    }

    // Protected owner export ONLY (requires ADMIN_EXPORT_KEY)
    if (req.method === 'GET') {
      const expectedKey = process.env.ADMIN_EXPORT_KEY || '';
      const providedKey = req.headers['x-admin-key'] || '';
      if (!keysEqual(providedKey, expectedKey)) {
        return res.status(401).json({ error: 'Unauthorized — valid admin key required.' });
      }

      const blobs = await listAllBlobs('subscribers/');
      const records = [];
      for (const b of blobs) {
        try {
          const obj = await get(b.pathname, { access: 'private', useCache: false });
          if (obj?.statusCode === 200 && obj.stream) {
            const text = await new Response(obj.stream).text();
            records.push(JSON.parse(text));
          }
        } catch { /* skip unreadable blob */ }
      }
      records.sort((a, b) => String(b.joinedAt || '').localeCompare(String(a.joinedAt || '')));

      if (String(req.query?.format || 'csv').toLowerCase() === 'json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).json({ count: records.length, subscribers: records });
      }

      const header = ['Name', 'Email ID', 'Role / Interest', 'State', 'Anonymous Visitor ID', 'Consent', 'Joined At'].map(csvCell).join(',');
      const lines = records.map(r => [
        r.name, r.email, r.interest, r.state, r.visitorId, r.consent ? 'Yes' : 'No', r.joinedAt
      ].map(csvCell).join(','));
      const csv = [header, ...lines].join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="find-your-startup-subscribers.csv"');
      return res.status(200).send(csv);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not process request' });
  }
}

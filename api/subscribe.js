import { get, put } from '@vercel/blob';
import {
  EMAIL_RE,
  checkRateLimit,
  csvCell,
  getSessionFromRequest,
  keysEqual,
  listAllBlobs,
  readJsonBody,
  subscriberKey,
} from './_session.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    // Authenticated opt-in signup (requires valid session cookie; uses session email ONLY)
    if (req.method === 'POST') {
      const session = getSessionFromRequest(req);
      if (!session?.email) {
        return res.status(401).json({ error: 'Please sign in first to subscribe to hiring alerts.' });
      }

      const rl = await checkRateLimit('subscribe', req, 10, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfterSec));
        return res.status(429).json({ error: 'Too many subscription attempts. Please try again in a few minutes.' });
      }

      const body = await readJsonBody(req);
      // Strictly ignore any email sent in the request body — take it from the verified session only
      const email = String(session.email).trim().toLowerCase().slice(0, 140);
      const name = String(body.name || session.name || '').trim().slice(0, 80);
      const interest = String(body.interest || '').trim().slice(0, 80);
      const statePref = String(body.state || 'All South India').trim().slice(0, 50);
      const vid = String(body.vid || '').trim().slice(0, 80);
      const consent = body.consent === true;

      if (!EMAIL_RE.test(email)) {
        return res.status(401).json({ error: 'Invalid session email.' });
      }
      if (!consent) {
        return res.status(400).json({ error: 'Please check the consent box to subscribe.' });
      }

      const emailHash = subscriberKey(email);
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
      return res.status(200).json({ ok: true, count: all.length, email });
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

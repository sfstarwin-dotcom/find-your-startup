import { del } from '@vercel/blob';
import { readRawBody, subscriberKey, verifyUnsubscribeToken } from './_session.js';

function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function maskEmail(email) {
  const s = String(email || '').trim();
  const [local, domain] = s.split('@');
  if (!local || !domain) return s;
  const shown = local.length <= 2 ? local[0] : local.slice(0, 2);
  return `${shown}***@${domain}`;
}

function htmlPage(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)} — Find Your Startup</title>
  <style>
    body { margin:0; font-family:Inter,system-ui,-apple-system,sans-serif; background:#f8fafc; color:#0f172a; display:flex; min-height:100vh; align-items:center; justify-content:center; padding:20px; }
    .card { max-width:440px; width:100%; background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:28px; box-shadow:0 12px 32px rgba(15,23,42,.08); }
    h1 { margin:0 0 10px; font-size:20px; }
    p { margin:0 0 18px; font-size:14px; color:#475569; line-height:1.55; }
    .btn { display:inline-block; border:none; border-radius:10px; padding:11px 18px; font-size:14px; font-weight:700; cursor:pointer; background:#dc2626; color:#fff; }
    .btn:hover { background:#b91c1c; }
    .link { display:inline-block; margin-left:12px; font-size:13px; color:#1d4ed8; font-weight:600; text-decoration:none; }
    .link:hover { text-decoration:underline; }
  </style>
</head>
<body>
  <main class="card">${bodyHtml}</main>
</body>
</html>`;
}

async function extractToken(req) {
  if (req.query?.token) return String(req.query.token).trim();
  const raw = (await readRawBody(req)).trim();
  if (!raw) return '';
  const ct = String(req.headers['content-type'] || '').toLowerCase();
  if (ct.includes('application/json')) {
    try { return String(JSON.parse(raw)?.token || '').trim(); } catch { return ''; }
  }
  if (ct.includes('application/x-www-form-urlencoded') || raw.includes('=')) {
    const params = new URLSearchParams(raw);
    return String(params.get('token') || '').trim();
  }
  return '';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const wantsJson = String(req.headers.accept || '').includes('application/json')
    && !String(req.headers.accept || '').includes('text/html');

  try {
    // GET shows a confirmation page ONLY — never deletes on GET
    if (req.method === 'GET') {
      const token = String(req.query?.token || '').trim();
      const email = verifyUnsubscribeToken(token);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      if (!email) {
        return res.status(400).send(htmlPage('Invalid link', `
          <h1>Invalid unsubscribe link</h1>
          <p>This unsubscribe link is missing or invalid. Please use the link from a recent Find Your Startup email.</p>
          <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
        `));
      }
      return res.status(200).send(htmlPage('Confirm unsubscribe', `
        <h1>Unsubscribe from hiring alerts?</h1>
        <p>Click below to stop receiving hiring alert emails at <strong>${escHtml(maskEmail(email))}</strong>.</p>
        <form method="POST" action="/api/unsubscribe">
          <input type="hidden" name="token" value="${escHtml(token)}" />
          <button type="submit" class="btn">Confirm Unsubscribe</button>
          <a class="link" href="/">Cancel</a>
        </form>
      `));
    }

    // POST deletes the subscriber record (supports confirmation form AND RFC 8058 one-click POST)
    if (req.method === 'POST') {
      const token = await extractToken(req);
      const email = verifyUnsubscribeToken(token);
      if (!email) {
        if (wantsJson) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          return res.status(400).json({ ok: false, error: 'Invalid unsubscribe token.' });
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(400).send(htmlPage('Invalid link', `
          <h1>Invalid unsubscribe link</h1>
          <p>We could not verify this unsubscribe request.</p>
          <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
        `));
      }

      const path = `subscribers/${subscriberKey(email)}.json`;
      try {
        await del(path);
      } catch { /* already unsubscribed / absent */ }

      if (wantsJson) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).json({ ok: true, unsubscribed: true });
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(htmlPage('Unsubscribed', `
        <h1>You’re unsubscribed</h1>
        <p>Hiring alerts for <strong>${escHtml(maskEmail(email))}</strong> have been removed. You will not receive further digest emails unless you subscribe again.</p>
        <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
      `));
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    if (wantsJson) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.status(500).json({ ok: false, error: 'Could not process unsubscribe request' });
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(500).send(htmlPage('Error', `
      <h1>Something went wrong</h1>
      <p>We could not process your unsubscribe request right now. Please try again shortly.</p>
      <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
    `));
  }
}

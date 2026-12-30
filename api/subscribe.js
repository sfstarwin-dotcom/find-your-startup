import { get, put } from '@vercel/blob';
import {
  EMAIL_RE,
  checkRateLimit,
  csvCell,
  getSessionFromRequest,
  keysEqual,
  listAllBlobs,
  readRawBody,
  signConfirmToken,
  subscriberKey,
  verifyConfirmToken,
} from './_session.js';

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
    .btn { display:inline-block; border:none; border-radius:10px; padding:11px 18px; font-size:14px; font-weight:700; cursor:pointer; background:#059669; color:#fff; }
    .btn:hover { background:#047857; }
    .link { display:inline-block; margin-left:12px; font-size:13px; color:#1d4ed8; font-weight:600; text-decoration:none; }
    .link:hover { text-decoration:underline; }
  </style>
</head>
<body>
  <main class="card">${bodyHtml}</main>
</body>
</html>`;
}

async function readSubscriber(email) {
  const path = `subscribers/${subscriberKey(email)}.json`;
  try {
    const obj = await get(path, { access: 'private', useCache: false });
    if (!obj || obj.statusCode !== 200 || !obj.stream) return null;
    return JSON.parse(await new Response(obj.stream).text());
  } catch {
    return null;
  }
}

function parseFormOrJson(raw, contentType) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return {};
  const ct = String(contentType || '').toLowerCase();
  if (ct.includes('application/json') || trimmed.startsWith('{')) {
    try { return JSON.parse(trimmed); } catch { return {}; }
  }
  if (ct.includes('application/x-www-form-urlencoded') || trimmed.includes('=')) {
    const params = new URLSearchParams(trimmed);
    const out = {};
    for (const [k, v] of params.entries()) out[k] = v;
    return out;
  }
  return {};
}

async function sendConfirmationEmail(email, name, interest, statePref, confirmUrl) {
  const resendKey = process.env.RESEND_API_KEY || '';
  const fromEmail = process.env.DIGEST_FROM_EMAIL || 'Find Your Startup <onboarding@resend.dev>';
  if (!resendKey) {
    return { ok: false, status: 503, error: 'Email confirmation service is not configured yet (RESEND_API_KEY missing). Your subscription was not confirmed.' };
  }
  const subject = 'Confirm your Find Your Startup hiring alerts';
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <h2 style="margin:0 0 8px;font-size:20px">Confirm your hiring alerts</h2>
      <p style="margin:0 0 14px;font-size:14px;color:#475569;line-height:1.55">
        Hi ${escHtml(name || 'Builder')}, please confirm you want live deep-tech job alerts for
        <strong>${escHtml(interest || 'All Roles')}</strong> · <strong>${escHtml(statePref || 'All South India')}</strong>.
        This link expires in 24 hours.
      </p>
      <p style="margin:18px 0">
        <a href="${escHtml(confirmUrl)}" style="display:inline-block;padding:11px 18px;border-radius:10px;background:#059669;color:#fff;font-weight:700;text-decoration:none">Confirm Hiring Alerts</a>
      </p>
      <p style="margin:16px 0 0;font-size:12px;color:#64748b">
        If you did not request this, you can safely ignore this email — you will not receive alerts unless you confirm.
      </p>
    </div>
  `;
  const text = `Confirm your Find Your Startup hiring alerts (${interest || 'All Roles'} · ${statePref || 'All South India'}):\n${confirmUrl}\n\nThis link expires in 24 hours. If you did not request this, ignore this email.`;
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: fromEmail, to: [email], subject, html, text }),
    });
    if (!resp.ok) {
      const detail = await resp.text().catch(() => '');
      console.error('Resend confirmation send failed:', resp.status, detail);
      return { ok: false, status: 502, error: 'Could not send confirmation email right now. Please try again later.' };
    }
    return { ok: true };
  } catch (err) {
    console.error('Resend confirmation send error:', err);
    return { ok: false, status: 502, error: 'Could not send confirmation email right now. Please try again later.' };
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const wantsJson = String(req.headers.accept || '').includes('application/json')
    && !String(req.headers.accept || '').includes('text/html');

  try {
    // Double opt-in confirmation page (GET ONLY shows Confirm button — never confirms on GET)
    if (req.method === 'GET' && req.query?.confirm !== undefined) {
      const token = String(req.query.confirm || '').trim();
      const email = verifyConfirmToken(token);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      if (!email) {
        return res.status(400).send(htmlPage('Invalid or expired link', `
          <h1>Invalid or expired confirmation link</h1>
          <p>This confirmation link is invalid or older than 24 hours. Please sign in on Find Your Startup and subscribe again to get a fresh link.</p>
          <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
        `));
      }
      return res.status(200).send(htmlPage('Confirm hiring alerts', `
        <h1>Confirm your hiring alert subscription</h1>
        <p>Click below to confirm hiring alerts for <strong>${escHtml(maskEmail(email))}</strong>.</p>
        <form method="POST" action="/api/subscribe">
          <input type="hidden" name="confirmToken" value="${escHtml(token)}" />
          <button type="submit" class="btn">Confirm Subscription</button>
          <a class="link" href="/">Cancel</a>
        </form>
      `));
    }

    if (req.method === 'POST') {
      const rawBody = await readRawBody(req);
      const body = parseFormOrJson(rawBody, req.headers['content-type']);
      const confirmToken = String(body.confirmToken || body.confirm || req.query?.confirm || '').trim();

      // Double opt-in POST confirmation (no session required so email links work on any device)
      if (confirmToken) {
        const email = verifyConfirmToken(confirmToken);
        if (!email) {
          if (wantsJson) {
            return res.status(400).json({ ok: false, error: 'Invalid or expired confirmation token.' });
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.status(400).send(htmlPage('Invalid or expired link', `
            <h1>Invalid or expired confirmation link</h1>
            <p>We could not verify this confirmation request. Please request a new confirmation email.</p>
            <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
          `));
        }

        const existing = await readSubscriber(email);
        if (!existing) {
          if (wantsJson) {
            return res.status(404).json({ ok: false, error: 'Subscription request not found. Please subscribe again.' });
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.status(404).send(htmlPage('Subscription not found', `
            <h1>Subscription request not found</h1>
            <p>Please sign in on Find Your Startup and subscribe again.</p>
            <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
          `));
        }

        const now = new Date().toISOString();
        const updated = {
          ...existing,
          email,
          consent: true,
          confirmed: true,
          confirmedAt: existing.confirmedAt || now,
        };
        await put(
          `subscribers/${subscriberKey(email)}.json`,
          JSON.stringify(updated),
          { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }
        );

        if (wantsJson) {
          return res.status(200).json({ ok: true, confirmed: true });
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(htmlPage('Confirmed', `
          <h1>You’re confirmed!</h1>
          <p>Hiring alerts for <strong>${escHtml(maskEmail(email))}</strong> are now active. You can unsubscribe anytime from the link in any alert email.</p>
          <a class="link" style="margin-left:0" href="/">Back to Find Your Startup</a>
        `));
      }

      // Authenticated opt-in signup (requires valid session cookie; uses session email ONLY)
      const session = getSessionFromRequest(req);
      if (!session?.email) {
        return res.status(401).json({ error: 'Please sign in first to subscribe to hiring alerts.' });
      }

      const rl = await checkRateLimit('subscribe', req, 10, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.setHeader('Retry-After', String(rl.retryAfterSec));
        return res.status(429).json({ error: 'Too many subscription attempts. Please try again in a few minutes.' });
      }

      // Strictly ignore any email sent in the request body — take it from the verified session only
      const email = String(session.email).trim().toLowerCase().slice(0, 140);
      const name = String(body.name || session.name || '').trim().slice(0, 80);
      const interest = String(body.interest || '').trim().slice(0, 80);
      const statePref = String(body.state || 'All South India').trim().slice(0, 50);
      const vid = String(body.vid || '').trim().slice(0, 80);
      const consent = body.consent === true || body.consent === 'true';

      if (!EMAIL_RE.test(email)) {
        return res.status(401).json({ error: 'Invalid session email.' });
      }
      if (!consent) {
        return res.status(400).json({ error: 'Please check the consent box to subscribe.' });
      }

      const emailHash = subscriberKey(email);
      const existing = await readSubscriber(email);
      const alreadyConfirmed = existing?.confirmed === true;
      const now = new Date().toISOString();

      const record = {
        name,
        email,
        interest,
        state: statePref,
        visitorId: vid,
        consent: true,
        confirmed: alreadyConfirmed,
        ...(alreadyConfirmed && existing.confirmedAt ? { confirmedAt: existing.confirmedAt } : {}),
        joinedAt: existing?.joinedAt || now,
        updatedAt: now,
      };

      await put(
        `subscribers/${emailHash}.json`,
        JSON.stringify(record),
        { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }
      );

      // Keep already-confirmed subscribers confirmed without re-sending email
      if (alreadyConfirmed) {
        const all = await listAllBlobs('subscribers/');
        return res.status(200).json({
          ok: true,
          confirmed: true,
          confirmationRequired: false,
          count: all.length,
          email,
          message: 'Your hiring alert preferences have been updated.',
        });
      }

      // Send 24-hour double opt-in confirmation email via Resend
      const siteOrigin = String(process.env.SITE_URL || 'https://find-your-startup.vercel.app').replace(/\/+$/, '');
      const token = signConfirmToken(email);
      const confirmUrl = `${siteOrigin}/api/subscribe?confirm=${encodeURIComponent(token)}`;
      const sendResult = await sendConfirmationEmail(email, name, interest, statePref, confirmUrl);
      if (!sendResult.ok) {
        return res.status(sendResult.status || 502).json({
          ok: false,
          confirmed: false,
          confirmationSent: false,
          error: sendResult.error,
        });
      }

      return res.status(200).json({
        ok: true,
        confirmed: false,
        confirmationRequired: true,
        confirmationSent: true,
        email,
        message: 'Check your inbox for a confirmation link (valid for 24 hours). You will not receive alerts until you confirm.',
      });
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

      const header = ['Name', 'Email ID', 'Role / Interest', 'State', 'Anonymous Visitor ID', 'Consent', 'Confirmed', 'Confirmed At', 'Joined At'].map(csvCell).join(',');
      const lines = records.map(r => [
        r.name, r.email, r.interest, r.state, r.visitorId, r.consent ? 'Yes' : 'No', r.confirmed === true ? 'Yes' : 'No', r.confirmedAt || '', r.joinedAt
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

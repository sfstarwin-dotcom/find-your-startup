import crypto from 'node:crypto';
import { get, list, put } from '@vercel/blob';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COOKIE_NAME = 'fys_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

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

function getSessionSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret) throw new Error('Set AUTH_SESSION_SECRET in Vercel');
  return secret;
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

function keysEqual(a, b) {
  if (!a || !b) return false;
  const ba = Buffer.from(String(a), 'utf-8');
  const bb = Buffer.from(String(b), 'utf-8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function emailKey(email) {
  return crypto.createHash('sha256').update(String(email).toLowerCase()).digest('hex').slice(0, 24);
}

function hashPassword(password, saltHex) {
  return crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  if (!keysEqual(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (!payload?.email || !payload?.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try { out[k] = decodeURIComponent(v); } catch { /* ignore bad cookie */ }
  }
  return out;
}

function setSessionCookie(req, res, token) {
  const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.headers.host?.endsWith('.vercel.app');
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SEC}`,
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req, res) {
  const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.headers.host?.endsWith('.vercel.app');
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function safeUser(u) {
  return {
    name: u.name || '',
    email: u.email,
    role: u.role || '',
    state: u.state || 'All South India',
    loginCount: Number(u.loginCount) || 1,
    createdAt: u.createdAt || '',
    lastLoginAt: u.lastLoginAt || '',
  };
}

async function readUser(email) {
  const path = `users/${emailKey(email)}.json`;
  try {
    const obj = await get(path, { access: 'private', useCache: false });
    if (!obj || obj.statusCode !== 200 || !obj.stream) return null;
    const text = await new Response(obj.stream).text();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function saveUser(user) {
  const path = `users/${emailKey(user.email)}.json`;
  await put(path, JSON.stringify(user), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

async function recordLoginEvent(user, action, req) {
  const now = new Date().toISOString();
  const stamp = now.replace(/[:.]/g, '-');
  const hash = emailKey(user.email).slice(0, 10);
  const rand = crypto.randomBytes(3).toString('hex');
  const ua = String(req.headers['user-agent'] || '').slice(0, 180);
  await put(
    `logins/${stamp}_${hash}_${rand}.json`,
    JSON.stringify({
      email: user.email,
      name: user.name || '',
      role: user.role || '',
      state: user.state || '',
      action,
      at: now,
      userAgent: ua,
    }),
    { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }
  );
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'GET') {
      // Owner-only export of registered users or login history (NEVER returns password hashes or salts)
      const exportType = String(req.query?.export || '').toLowerCase();
      if (exportType === 'users' || exportType === 'logins') {
        const expectedKey = process.env.ADMIN_EXPORT_KEY || '';
        const providedKey = req.headers['x-admin-key'] || '';
        if (!keysEqual(providedKey, expectedKey)) {
          return res.status(401).json({ error: 'Unauthorized — valid admin key required.' });
        }

        const prefix = exportType === 'users' ? 'users/' : 'logins/';
        const blobs = await listAllBlobs(prefix);
        const rows = [];
        for (const b of blobs) {
          try {
            const obj = await get(b.pathname, { access: 'private', useCache: false });
            if (obj?.statusCode === 200 && obj.stream) {
              const parsed = JSON.parse(await new Response(obj.stream).text());
              rows.push(exportType === 'users' ? safeUser(parsed) : parsed);
            }
          } catch { /* skip unreadable blob */ }
        }
        rows.sort((a, b) => String(b.lastLoginAt || b.at || '').localeCompare(String(a.lastLoginAt || a.at || '')));

        if (String(req.query?.format || 'json').toLowerCase() === 'csv') {
          const header = exportType === 'users'
            ? ['Name', 'Email', 'Role / Interest', 'State', 'Login Count', 'Created At', 'Last Login At']
            : ['Action', 'Name', 'Email', 'Role / Interest', 'State', 'At', 'User Agent'];
          const lines = rows.map(r => (exportType === 'users'
            ? [r.name, r.email, r.role, r.state, r.loginCount, r.createdAt, r.lastLoginAt]
            : [r.action, r.name, r.email, r.role, r.state, r.at, r.userAgent]
          ).map(csvCell).join(','));
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="find-your-startup-${exportType}.csv"`);
          return res.status(200).send([header.map(csvCell).join(','), ...lines].join('\n'));
        }
        return res.status(200).json({ ok: true, count: rows.length, [exportType]: rows });
      }

      // Check current session cookie
      const cookies = parseCookies(req.headers.cookie);
      const payload = verifyToken(cookies[COOKIE_NAME]);
      if (!payload) {
        return res.status(200).json({ ok: true, authenticated: false });
      }
      return res.status(200).json({
        ok: true,
        authenticated: true,
        user: {
          name: payload.name || '',
          email: payload.email,
          role: payload.role || '',
          state: payload.state || 'All South India',
        },
      });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const action = String(body.action || '').toLowerCase();

      if (action === 'logout') {
        clearSessionCookie(req, res);
        return res.status(200).json({ ok: true, authenticated: false });
      }

      const email = String(body.email || '').trim().toLowerCase().slice(0, 140);
      const password = String(body.password || '');

      if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      }

      if (action === 'signup') {
        const rl = await checkRateLimit('signup', req, 10, 10 * 60 * 1000);
        if (!rl.allowed) {
          res.setHeader('Retry-After', String(rl.retryAfterSec));
          return res.status(429).json({ error: 'Too many signup attempts. Please try again in a few minutes.' });
        }
        const name = String(body.name || '').trim().slice(0, 80);
        const role = String(body.role || '').trim().slice(0, 80);
        const statePref = String(body.state || 'All South India').trim().slice(0, 50);
        if (name.length < 2) {
          return res.status(400).json({ error: 'Please enter your full name.' });
        }

        const existing = await readUser(email);
        if (existing) {
          return res.status(409).json({ error: 'An account with this email already exists. Please Sign In instead.' });
        }

        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = hashPassword(password, salt);
        const now = new Date().toISOString();
        const user = {
          name,
          email,
          role,
          state: statePref,
          salt,
          passwordHash,
          loginCount: 1,
          createdAt: now,
          lastLoginAt: now,
        };
        await saveUser(user);
        await recordLoginEvent(user, 'signup', req);

        const token = signToken({
          email: user.email,
          name: user.name,
          role: user.role,
          state: user.state,
          iat: Date.now(),
          exp: Date.now() + SESSION_TTL_SEC * 1000,
        });
        setSessionCookie(req, res, token);
        return res.status(200).json({ ok: true, authenticated: true, user: safeUser(user) });
      }

      if (action === 'login') {
        const rl = await checkRateLimit('login', req, 10, 10 * 60 * 1000);
        if (!rl.allowed) {
          res.setHeader('Retry-After', String(rl.retryAfterSec));
          return res.status(429).json({ error: 'Too many login attempts. Please try again in a few minutes.' });
        }
        const existing = await readUser(email);
        if (!existing || !existing.salt || !existing.passwordHash) {
          return res.status(401).json({ error: 'Invalid email or password.' });
        }
        const candidateHash = hashPassword(password, existing.salt);
        if (!keysEqual(candidateHash, existing.passwordHash)) {
          return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const updated = {
          ...existing,
          loginCount: (Number(existing.loginCount) || 0) + 1,
          lastLoginAt: new Date().toISOString(),
        };
        await saveUser(updated);
        await recordLoginEvent(updated, 'login', req);

        const token = signToken({
          email: updated.email,
          name: updated.name,
          role: updated.role,
          state: updated.state,
          iat: Date.now(),
          exp: Date.now() + SESSION_TTL_SEC * 1000,
        });
        setSessionCookie(req, res, token);
        return res.status(200).json({ ok: true, authenticated: true, user: safeUser(updated) });
      }

      return res.status(400).json({ error: 'Unsupported auth action.' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Authentication service unavailable' });
  }
}

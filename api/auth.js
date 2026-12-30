import crypto from 'node:crypto';
import { del, get, put } from '@vercel/blob';
import {
  EMAIL_RE,
  SESSION_TTL_SEC,
  checkRateLimit,
  clearSessionCookie,
  csvCell,
  emailKey,
  getSessionFromRequest,
  keysEqual,
  listAllBlobs,
  readJsonBody,
  setSessionCookie,
  signToken,
  subscriberKey,
} from './_session.js';

function hashPassword(password, saltHex) {
  return crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), 64).toString('hex');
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

async function deleteAccountData(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const uPath = `users/${emailKey(normalized)}.json`;
  const sPath = `subscribers/${subscriberKey(normalized)}.json`;
  const loginHash = emailKey(normalized).slice(0, 10);

  let removedUser = 0;
  let removedSubs = 0;
  let removedLogins = 0;

  try {
    await del(uPath);
    removedUser = 1;
  } catch { /* user blob may already be absent */ }

  try {
    await del(sPath);
    removedSubs = 1;
  } catch { /* subscription may not exist */ }

  // Remove all login events belonging strictly to this session email
  const loginBlobs = await listAllBlobs('logins/');
  const matchingPaths = [];
  for (const b of loginBlobs) {
    if (!b.pathname.includes(`_${loginHash}_`)) continue;
    try {
      const obj = await get(b.pathname, { access: 'private', useCache: false });
      if (obj?.statusCode === 200 && obj.stream) {
        const rec = JSON.parse(await new Response(obj.stream).text());
        if (String(rec?.email || '').trim().toLowerCase() === normalized) {
          matchingPaths.push(b.pathname);
        }
      }
    } catch { /* skip unreadable blob */ }
  }
  if (matchingPaths.length) {
    await del(matchingPaths);
    removedLogins = matchingPaths.length;
  }

  return { user: removedUser, subscriptions: removedSubs, logins: removedLogins };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'DELETE') {
      const session = getSessionFromRequest(req);
      if (!session?.email) {
        return res.status(401).json({ error: 'Please sign in to delete your account.' });
      }
      const removed = await deleteAccountData(session.email);
      clearSessionCookie(req, res);
      return res.status(200).json({ ok: true, deleted: true, authenticated: false, removed });
    }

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
      const payload = getSessionFromRequest(req);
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

      if (action === 'delete') {
        const session = getSessionFromRequest(req);
        if (!session?.email) {
          return res.status(401).json({ error: 'Please sign in to delete your account.' });
        }
        const removed = await deleteAccountData(session.email);
        clearSessionCookie(req, res);
        return res.status(200).json({ ok: true, deleted: true, authenticated: false, removed });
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

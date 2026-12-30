import crypto from 'node:crypto';
import { get, list, put } from '@vercel/blob';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const COOKIE_NAME = 'fys_session';
export const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

export async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf-8');
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf-8');
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const raw = (await readRawBody(req)).trim();
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export function getSessionSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret) throw new Error('Set AUTH_SESSION_SECRET in Vercel');
  return secret;
}

export function keysEqual(a, b) {
  if (!a || !b) return false;
  const ba = Buffer.from(String(a), 'utf-8');
  const bb = Buffer.from(String(b), 'utf-8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function emailKey(email) {
  return crypto.createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex').slice(0, 24);
}

export function subscriberKey(email) {
  return crypto.createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex').slice(0, 20);
}

export function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token) {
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

// Separate HMAC namespace for unsubscribe links ("unsubscribe:" prefix)
export function signUnsubscribeToken(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const data = Buffer.from(normalized, 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(`unsubscribe:${data}`).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyUnsubscribeToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(`unsubscribe:${data}`).digest('base64url');
  if (!keysEqual(sig, expected)) return null;
  try {
    const email = Buffer.from(data, 'base64url').toString('utf-8').trim().toLowerCase();
    return EMAIL_RE.test(email) ? email : null;
  } catch {
    return null;
  }
}

// Separate HMAC namespace & 24-hour expiry for double opt-in confirmation ("confirm:" prefix)
export const CONFIRM_TTL_MS = 24 * 60 * 60 * 1000;

export function signConfirmToken(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const payload = { email: normalized, exp: Date.now() + CONFIRM_TTL_MS };
  const data = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(`confirm:${data}`).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyConfirmToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(`confirm:${data}`).digest('base64url');
  if (!keysEqual(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    const email = String(payload?.email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email) || typeof payload?.exp !== 'number' || Date.now() > payload.exp) return null;
    return email;
  } catch {
    return null;
  }
}

export function parseCookies(header) {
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

export function getSessionFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  return verifyToken(cookies[COOKIE_NAME]);
}

export function setSessionCookie(req, res, token) {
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

export function clearSessionCookie(req, res) {
  const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.headers.host?.endsWith('.vercel.app');
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || String(req.headers['x-real-ip'] || '').trim() || req.socket?.remoteAddress || 'unknown';
}

// Shared rate limiter via Vercel Blob (works across serverless instances; hashes IPs so no raw IPs are stored)
export async function checkRateLimit(bucket, req, maxAttempts = 10, windowMs = 10 * 60 * 1000) {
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

export async function listAllBlobs(prefix) {
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix, limit: 1000, cursor });
    out.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop Excel/Sheets running it as a formula
  return `"${s.replace(/"/g, '""')}"`;
}

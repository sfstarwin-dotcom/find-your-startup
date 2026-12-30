import { get, list, put } from '@vercel/blob';
import {
  EMAIL_RE,
  getSessionFromRequest,
  keysEqual,
  readJsonBody,
  signUnsubscribeToken,
  subscriberKey,
} from './_session.js';
import {
  WINDOW_DAYS,
  buildWeeklyDigestEmail,
  createResendProvider,
  fetchAllLiveRoles,
  filterFreshDeduplicatedRoles,
  getNextScheduledDelivery,
  maskEmail,
  matchRolesForPreference,
  runWeeklyDigest,
} from './_alerts.js';

// Vercel Serverless Function: /api/live-digest
// GET  /api/live-digest?state=...&interest=...     -> Weekly-filtered preview (7 days + marked unknown dates)
// GET  /api/live-digest?action=status              -> Current signed-in user's alert status + next scheduled delivery
// GET  /api/live-digest?action=logs (x-admin-key)  -> Owner-only delivery success/failure logs
// POST /api/live-digest (x-admin-key):
//   { action: 'preview', state, interest }         -> Render preview HTML/text without sending
//   { action: 'test', to, state, interest }        -> Send [TEST] email to ONE owner-specified address only
//   { action: 'send', executionId? }               -> Run idempotent weekly digest for confirmed subscribers

function createBlobStore() {
  return {
    async getJson(path) {
      try {
        const obj = await get(path, { access: 'private', useCache: false });
        if (!obj || obj.statusCode !== 200 || !obj.stream) return null;
        return JSON.parse(await new Response(obj.stream).text());
      } catch {
        return null;
      }
    },
    async putJson(path, data) {
      await put(path, JSON.stringify(data), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      });
    },
    async listConfirmedSubscribers() {
      const out = [];
      let cursor;
      do {
        const page = await list({ prefix: 'subscribers/', limit: 1000, cursor });
        for (const b of page.blobs) {
          try {
            const obj = await get(b.pathname, { access: 'private', useCache: false });
            if (obj?.statusCode === 200 && obj.stream) {
              const rec = JSON.parse(await new Response(obj.stream).text());
              if (rec?.email && rec.consent === true && rec.confirmed === true) out.push(rec);
            }
          } catch { /* skip unreadable blob */ }
        }
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      return out;
    },
    async listRecentRuns(limit = 10) {
      const blobs = [];
      let cursor;
      do {
        const page = await list({ prefix: 'deliveries/runs/', limit: 1000, cursor });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      blobs.sort((a, b) => String(b.pathname).localeCompare(String(a.pathname)));
      const runs = [];
      for (const b of blobs.slice(0, limit)) {
        const rec = await this.getJson(b.pathname);
        if (rec) runs.push(rec);
      }
      return runs;
    },
    async updateSubscriberDelivery(email, patch) {
      const path = `subscribers/${subscriberKey(email)}.json`;
      const existing = await this.getJson(path);
      if (!existing) return;
      await this.putJson(path, { ...existing, ...patch });
    },
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const resendKey = process.env.RESEND_API_KEY || '';
  const fromEmail = process.env.DIGEST_FROM_EMAIL || 'Find Your Startup <onboarding@resend.dev>';
  const siteUrl = String(process.env.SITE_URL || 'https://find-your-startup.vercel.app').replace(/\/+$/, '');
  const now = new Date();
  const nextDelivery = getNextScheduledDelivery(now);
  const store = createBlobStore();

  try {
    if (req.method === 'GET') {
      const action = String(req.query?.action || '').trim().toLowerCase();

      // Current signed-in user's subscription status + next scheduled delivery
      if (action === 'status') {
        res.setHeader('Cache-Control', 'no-store');
        const session = getSessionFromRequest(req);
        if (!session?.email) {
          return res.status(200).json({
            ok: true,
            authenticated: false,
            subscribed: false,
            confirmed: false,
            emailDeliveryConfigured: Boolean(resendKey),
            schedule: nextDelivery,
          });
        }
        const sub = await store.getJson(`subscribers/${subscriberKey(session.email)}.json`);
        const latest = await store.getJson('deliveries/latest.json');
        return res.status(200).json({
          ok: true,
          authenticated: true,
          email: session.email,
          subscribed: Boolean(sub && sub.consent === true),
          confirmed: Boolean(sub && sub.consent === true && sub.confirmed === true),
          interest: sub?.interest || '',
          state: sub?.state || 'All South India',
          joinedAt: sub?.joinedAt || null,
          confirmedAt: sub?.confirmedAt || null,
          lastDeliveredAt: sub?.lastDeliveredAt || null,
          lastDeliveryStatus: sub?.lastDeliveryStatus || null,
          lastDeliveryCount: sub?.lastDeliveryCount ?? null,
          emailDeliveryConfigured: Boolean(resendKey),
          schedule: nextDelivery,
          latestRunAt: latest?.generatedAt || null,
          latestRunStatus: latest?.status || null,
        });
      }

      // Owner-only delivery logs (requires x-admin-key)
      if (action === 'logs') {
        res.setHeader('Cache-Control', 'no-store');
        const expectedKey = process.env.ADMIN_EXPORT_KEY || '';
        const providedKey = req.headers['x-admin-key'] || '';
        if (!keysEqual(providedKey, expectedKey)) {
          return res.status(401).json({ ok: false, error: 'Unauthorized — valid admin key required.' });
        }
        const latest = await store.getJson('deliveries/latest.json');
        const runs = await store.listRecentRuns(10);
        const subs = await store.listConfirmedSubscribers();
        return res.status(200).json({
          ok: true,
          emailDeliveryConfigured: Boolean(resendKey),
          schedule: nextDelivery,
          confirmedSubscriberCount: subs.length,
          latest,
          runs,
        });
      }

      // Default GET: weekly-filtered live job preview
      const statePref = String(req.query?.state || 'All South India');
      const interest = String(req.query?.interest || '');
      const { roles: allRoles, syncedBoards, boardErrors } = await fetchAllLiveRoles(fetch, now);
      const { roles: freshPool, stats } = filterFreshDeduplicatedRoles(allRoles, {
        now,
        windowDays: WINDOW_DAYS,
        includeUnknownDates: true,
      });
      const match = matchRolesForPreference(freshPool, statePref, interest);

      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=900');
      return res.status(200).json({
        ok: true,
        updatedAt: now.toISOString(),
        windowDays: WINDOW_DAYS,
        schedule: nextDelivery,
        emailDeliveryConfigured: Boolean(resendKey),
        syncedBoards,
        ...(boardErrors.length ? { boardErrors } : {}),
        totalLive: stats.totalInput,
        expiredExcluded: stats.expiredExcluded,
        duplicatesRemoved: stats.duplicatesRemoved,
        staleExcluded: stats.staleExcluded,
        freshCount: match.freshMatched,
        unknownDateCount: match.unknownDateMatched,
        totalMatched: match.totalMatched,
        govtCount: match.roles.filter((r) => Boolean(r.govt)).length,
        roles: match.roles,
      });
    }

    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'no-store');
      const expectedKey = process.env.ADMIN_EXPORT_KEY || '';
      const providedKey = req.headers['x-admin-key'] || '';
      if (!keysEqual(providedKey, expectedKey)) {
        return res.status(401).json({ ok: false, error: 'Unauthorized — valid admin key required.' });
      }

      const body = await readJsonBody(req);
      const action = String(body.action || 'send').trim().toLowerCase();
      const statePref = String(body.state || 'All South India').trim();
      const interest = String(body.interest || '').trim();

      // Owner preview (never sends any email)
      if (action === 'preview') {
        const { roles: allRoles, syncedBoards } = await fetchAllLiveRoles(fetch, now);
        const { roles: freshPool, stats } = filterFreshDeduplicatedRoles(allRoles, {
          now,
          windowDays: WINDOW_DAYS,
          includeUnknownDates: true,
        });
        const match = matchRolesForPreference(freshPool, statePref, interest);
        const previewMsg = buildWeeklyDigestEmail({
          sub: { name: 'Preview', state: statePref, interest },
          roles: match.roles,
          generatedAt: now.toISOString(),
          unsubUrl: `${siteUrl}/api/unsubscribe?token=preview`,
          siteUrl,
          windowDays: WINDOW_DAYS,
          isTest: true,
        });
        return res.status(200).json({
          ok: true,
          action: 'preview',
          emailDeliveryConfigured: Boolean(resendKey),
          schedule: nextDelivery,
          syncedBoards,
          filterStats: stats,
          matchedCount: match.totalMatched,
          subject: previewMsg.subject,
          text: previewMsg.text,
          html: previewMsg.html,
        });
      }

      // Owner-controlled single test email (never emails real subscribers)
      if (action === 'test') {
        const to = String(body.to || '').trim().toLowerCase();
        if (!EMAIL_RE.test(to)) {
          return res.status(400).json({ ok: false, error: 'Enter a valid single test recipient email address.' });
        }
        if (!resendKey) {
          return res.status(503).json({
            ok: false,
            configured: false,
            error: 'RESEND_API_KEY is not configured in Vercel yet. Add RESEND_API_KEY (and DIGEST_FROM_EMAIL) in Vercel Project Settings → Environment Variables, then redeploy.',
          });
        }
        const { roles: allRoles, syncedBoards } = await fetchAllLiveRoles(fetch, now);
        const { roles: freshPool, stats } = filterFreshDeduplicatedRoles(allRoles, {
          now,
          windowDays: WINDOW_DAYS,
          includeUnknownDates: true,
        });
        const match = matchRolesForPreference(freshPool, statePref, interest);
        if (!match.roles.length) {
          return res.status(200).json({
            ok: false,
            error: `No matching openings posted in the last ${WINDOW_DAYS} days (or unknown date) for ${interest || 'All Roles'} · ${statePref}. Try "All South India".`,
            filterStats: stats,
          });
        }

        const unsubUrl = `${siteUrl}/api/unsubscribe?token=${encodeURIComponent(signUnsubscribeToken(to))}`;
        const msg = buildWeeklyDigestEmail({
          sub: { name: 'Owner Test', state: statePref, interest },
          roles: match.roles,
          generatedAt: now.toISOString(),
          unsubUrl,
          siteUrl,
          windowDays: WINDOW_DAYS,
          isTest: true,
        });
        const provider = createResendProvider({ apiKey: resendKey, fromEmail });
        const outcome = await provider.send({
          to,
          subject: msg.subject,
          html: msg.html,
          text: msg.text,
          headers: msg.headers,
        });

        await store.putJson(`deliveries/tests/${now.toISOString().replace(/[:.]/g, '-')}.json`, {
          type: 'owner_test',
          toMasked: maskEmail(to),
          state: statePref,
          interest,
          roleCount: match.roles.length,
          status: outcome.ok ? 'sent' : 'failed',
          messageId: outcome.id || null,
          error: outcome.ok ? null : String(outcome.error || 'send failed').slice(0, 200),
          sentAt: now.toISOString(),
        });

        if (!outcome.ok) {
          return res.status(502).json({
            ok: false,
            error: `Resend rejected test email: ${String(outcome.error || `HTTP ${outcome.status}`)}`,
          });
        }
        return res.status(200).json({
          ok: true,
          action: 'test',
          toMasked: maskEmail(to),
          messageId: outcome.id || null,
          roleCount: match.roles.length,
          freshCount: match.freshMatched,
          unknownDateCount: match.unknownDateMatched,
          syncedBoards,
          message: `Test email sent to ${maskEmail(to)} (${match.roles.length} matching roles). Real subscribers were not emailed.`,
        });
      }

      // Full idempotent weekly send (owner-triggered manual run)
      if (!resendKey) {
        return res.status(503).json({
          ok: false,
          configured: false,
          error: 'Email delivery is not configured yet. Add RESEND_API_KEY (and DIGEST_FROM_EMAIL) in Vercel Project Settings → Environment Variables.',
        });
      }

      const provider = createResendProvider({ apiKey: resendKey, fromEmail });
      const runLog = await runWeeklyDigest({
        now,
        executionId: String(body.executionId || '').trim(),
        source: 'manual',
        siteUrl,
        provider,
        store,
        fetchRoles: (ts) => fetchAllLiveRoles(fetch, ts),
        signUnsubscribe: signUnsubscribeToken,
        hashSubscriberKey: subscriberKey,
      });

      return res.status(200).json({
        ok: true,
        configured: true,
        ...runLog,
      });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: 'Digest service error' });
  }
}

import { handleSchedule } from '@vercel/schedules';
import { get, list, put } from '@vercel/blob';
import { signUnsubscribeToken, subscriberKey } from './_session.js';
import { createResendProvider, fetchAllLiveRoles, runWeeklyDigest } from './_alerts.js';

// Private Vercel Schedule handler (configured in vercel.json under `schedules`).
// Invoked automatically every Monday at 9:00 AM IST via schedule/v1beta trigger.
// Has NO public HTTP URL; only Vercel's scheduler can invoke it.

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
    async updateSubscriberDelivery(email, patch) {
      const path = `subscribers/${subscriberKey(email)}.json`;
      const existing = await this.getJson(path);
      if (!existing) return;
      await this.putJson(path, { ...existing, ...patch });
    },
  };
}

export const POST = handleSchedule(async (metadata) => {
  const resendKey = process.env.RESEND_API_KEY || '';
  const fromEmail = process.env.DIGEST_FROM_EMAIL || 'Find Your Startup <onboarding@resend.dev>';
  const siteUrl = String(process.env.SITE_URL || 'https://find-your-startup.vercel.app').replace(/\/+$/, '');
  const store = createBlobStore();

  if (!resendKey) {
    const skippedRun = {
      runId: `${new Date().toISOString().replace(/[:.]/g, '-')}_unconfigured`,
      source: 'schedule',
      executionId: metadata?.executionId || null,
      status: 'skipped_unconfigured',
      generatedAt: new Date().toISOString(),
      error: 'RESEND_API_KEY is not configured in Vercel Environment Variables.',
      sentCount: 0,
      failedCount: 0,
    };
    await store.putJson(`deliveries/runs/${skippedRun.runId}.json`, skippedRun);
    await store.putJson('deliveries/latest.json', skippedRun);
    console.warn('weekly-job-alerts skipped: RESEND_API_KEY not configured');
    return;
  }

  const provider = createResendProvider({ apiKey: resendKey, fromEmail });
  const result = await runWeeklyDigest({
    now: new Date(),
    executionId: metadata?.executionId || '',
    source: 'schedule',
    siteUrl,
    provider,
    store,
    fetchRoles: (now) => fetchAllLiveRoles(fetch, now),
    signUnsubscribe: signUnsubscribeToken,
    hashSubscriberKey: subscriberKey,
  });

  console.log(
    `weekly-job-alerts done (${result.status}): sent=${result.sentCount} skippedDup=${result.skippedDuplicateCount} skippedNoMatch=${result.skippedNoMatchesCount} failed=${result.failedCount}`
  );
});

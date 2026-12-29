/* ==========================================================================
   Live ATS Role Sync — Find Your Startup
   Pulls real-time open postings from /api/live-roles (official ATS APIs &
   official career pages) so the unified top-bar Hiring Hub always reflects
   real openings directly from each startup's own website.
   ========================================================================== */
(function () {
  async function syncLiveATS() {
    try {
      const res = await fetch('/api/live-roles', { method: 'GET', credentials: 'same-origin' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.ok || !data.live) return;

      window.LIVE_ROLES_MAP = window.LIVE_ROLES_MAP || {};
      window.LIVE_ROLES_SYNCED_AT = data.updatedAt || new Date().toISOString();
      Object.keys(data.live).forEach((id) => {
        const payload = data.live[id];
        if (payload && Array.isArray(payload.roles) && payload.roles.length) {
          window.LIVE_ROLES_MAP[id] = {
            ...window.LIVE_ROLES_MAP[id],
            ...payload,
            note: `Synced live from ${payload.source} (${payload.roles.length} open postings matching their official board).`,
          };
        }
      });
      window.dispatchEvent(new Event('fys:live-roles-synced'));
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncLiveATS);
  } else {
    syncLiveATS();
  }
})();
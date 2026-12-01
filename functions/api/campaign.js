import { authenticated, configured, json, validOrigin } from '../../lib/gig-auth.js';
export const onRequestGet = async ({ env }) => {
  if (!env.GIGS) return json({ enabled: false }, 503);
  const saved = await env.GIGS.get('get-dave-home-enabled');
  return json({ enabled: saved !== 'false' });
};
export const onRequestPut = async ({ request, env }) => {
  if (!validOrigin(request)) return json({ error: 'Invalid origin.' }, 403);
  if (!configured(env) || !await authenticated(request, env)) return json({ error: 'Please sign in.' }, 401);
  let data;
  try { data = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (typeof data?.enabled !== 'boolean') return json({ error: 'Choose a campaign status.' }, 400);
  await env.GIGS.put('get-dave-home-enabled', String(data.enabled));
  return json({ enabled: data.enabled });
};

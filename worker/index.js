// GET /torvalds.svg   the card, ready for any README
// GET /torvalds.json  public stats for the site, so visitors do not spend their own GitHub quota
import { fetchStats, observe, LOGIN } from '../src/engine.js';
import { card } from '../src/card.js';

const HEAD = { 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' };
const text = (msg, status, why) => new Response(msg, { status, headers: { ...HEAD, 'cache-control': status === 503 ? 'no-store' : 'public, max-age=60', ...(why && { 'x-github-status': String(why), 'access-control-expose-headers': 'x-github-status' }) } });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), m = url.pathname.match(/^\/([^/]+)\.(svg|json)$/);
    if (req.method !== 'GET') return text('GET only', 405);
    if (!m) return url.pathname === '/' ? Response.redirect('https://shrijeetdev.github.io/whichstar/', 302) : text('Not found', 404);
    const login = m[1].toLowerCase(), kind = m[2];
    if (!LOGIN.test(login)) return text('Not a GitHub username', 400);
    const cache = caches.default, key = new Request(`${url.origin}/${login}.${kind}`), hit = await cache.match(key);
    if (hit) return hit;
    try {
      const stats = await fetchStats(login, { token: env.GITHUB_TOKEN, fetch: (u, o) => fetch(u, { ...o, headers: { ...o.headers, 'user-agent': 'whichstar' } }) });
      const res = new Response(kind === 'svg' ? card(observe(stats)) : JSON.stringify(stats), { headers: {
        ...HEAD, 'content-type': kind === 'svg' ? 'image/svg+xml; charset=utf-8' : 'application/json', 'cache-control': 'public, max-age=21600',
        ...(kind === 'svg' && { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; font-src data:" }) } });
      ctx.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (e) { return e.status === 404 ? text('No such GitHub account', 404) : text('GitHub is busy, try again soon', 503, e.status || 'error'); }
  },
};

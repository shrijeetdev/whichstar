import { colour, rng } from './engine.js';
import { css, esc } from './card.js';
import font from './font.js';

const W = 1000, H = 420;
const SIZE = { redsuper: 4.6, bluesuper: 4.6, blackhole: 5, redgiant: 3.8, bluegiant: 3.8, supernova: 4.4, bluestar: 3, wolfrayet: 3, sunlike: 2.6, pulsar: 2.6, neutron: 2.2 };
const COLS = [26, 222, 602, 790], ROWS = [26, 198], CELL = 7, SLOTS = COLS.length * ROWS.length;

// Newest 56 visitors sit in eight constellations of seven around the owner. One star per row, so names never collide.
export function place(id, i) {
  const r = rng(id), slot = [2, 5, 6, 1, 0, 7, 4, 3][Math.floor(i / CELL) % SLOTS], j = [3, 0, 5, 1, 6, 2, 4][i % CELL];
  return [COLS[slot % 4] + 6 + r() * 84, ROWS[slot >> 2] + j * 22 + 4 + r() * 6];
}
// Everyone before them drifts into the Milky Way, a band across the whole sky.
export function drift(id) {
  const r = rng(id), x = r() * W, off = (r() + r() + r() - 1.5) * 74;
  return [x, 340 - x * 0.26 + off];
}
// stars = [{login,id,type,kelvin}], owner first, then visitors in order of arrival.
export function sky(stars) {
  const r = rng(7), [owner, ...guests] = stars, n = v => v.toFixed(1), name = s => esc(s.length > 14 ? s.slice(0, 13) + '\u2026' : s);
  const dust = Array.from({ length: 420 }, (_, i) => { const [x, y] = i % 2 ? drift(i * 977) : [r() * W, r() * H]; return `<circle cx="${n(x)}" cy="${n(y)}" r="${(0.3 + r() ** 4 * 0.9).toFixed(2)}" opacity="${(0.12 + r() * 0.4).toFixed(2)}"/>`; }).join('');
  const first = Math.max(0, Math.ceil((guests.length - CELL * SLOTS) / CELL) * CELL);
  const old = guests.slice(0, first).map(g => { const [x, y] = drift(g.id); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n((SIZE[g.type] ?? 2.1) * 0.42)}" fill="${css(colour(g.kelvin))}" opacity=".7"/>`; }).join('');
  let lines = '', dots = '';
  for (let i = first; i < guests.length; i += CELL) {
    const group = guests.slice(i, i + CELL).map((g, k) => ({ g, k: i + k, p: place(g.id, i + k) })).sort((a, b) => a.p[1] - b.p[1]);
    if (group.length > 1) lines += `<path d="M${group.map(s => s.p.map(n).join(' ')).join('L')}"/>`;
    for (const { g, k, p: [x, y] } of group) {
      const s = SIZE[g.type] ?? 2.1;
      dots += `<g fill="${css(colour(g.kelvin))}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(s * 3)}" opacity=".18"/><circle cx="${n(x)}" cy="${n(y)}" r="${s}"${k === guests.length - 1 ? ' class="p"' : ''}/><text x="${n(x + 11)}" y="${n(y + 4.5)}" font-size="13" fill="#d7d9e2">${name(g.login)}</text></g>`;
    }
  }
  const oc = css(colour(owner.kelvin));
  const msg = guests.length ? `${guests.length.toLocaleString('en-US')} ${guests.length === 1 ? 'visitor is' : 'visitors are'} in this sky. Click to add your star.` : 'This sky is empty. Click to add the first star.';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(msg)}"><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${font})}text{font-family:J,Futura,sans-serif}.p{animation:p 2.4s ease-in-out infinite alternate}@keyframes p{to{opacity:.35}}@media(prefers-reduced-motion:reduce){.p{animation:none}}</style><defs><clipPath id="f"><rect width="${W}" height="${H}" rx="14"/></clipPath><radialGradient id="h"><stop offset="0" stop-color="${oc}"/><stop offset=".12" stop-color="${oc}" stop-opacity=".5"/><stop offset="1" stop-color="${oc}" stop-opacity="0"/></radialGradient><filter id="b" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="34"/></filter><radialGradient id="v" cy=".45"><stop offset="0" stop-color="#101a33"/><stop offset="1" stop-color="#04060d"/></radialGradient></defs><g clip-path="url(#f)"><rect width="${W}" height="${H}" fill="url(#v)"/><path d="M-40 300L1040 0V90L-40 400Z" fill="#8c8fd0" opacity=".2" filter="url(#b)"/><g fill="#fff">${dust}</g>${old}<g fill="none" stroke="#8fa3d8" stroke-opacity=".4" stroke-width=".8">${lines}</g><circle cx="${W / 2}" cy="${H / 2 - 16}" r="80" fill="url(#h)"/><circle cx="${W / 2}" cy="${H / 2 - 16}" r="9" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" text-anchor="middle" font-size="16" fill="#fff">${esc(owner.login)}</text>${dots}<text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-size="18" fill="#fff" stroke="#04060d" stroke-width="5" paint-order="stroke">${esc(msg)}</text></g></svg>`;
}

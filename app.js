import { fetchStats, observe, kelvin, sunsText, TYPES, LOGIN } from './src/engine.js';
import { mountStar } from './src/star.js';
import FAMOUS from './src/famous.js';
import SAMPLES from './src/samples.js';

const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const famous = Object.fromEntries(FAMOUS.map(f => [f.login.toLowerCase(), f]));
const view = mountStar($('#star'));
const article = n => /^[aeiou]/i.test(n) ? 'an' : 'a';
let current = null, ticket = 0;

// ---------- data
const key = l => 'ws1:' + l.toLowerCase();
const cached = l => { try { const c = JSON.parse(localStorage.getItem(key(l))); return c && Date.now() - c.at < 6 * 36e5 ? c.s : null; } catch { return null; } };
const keep = (l, s) => { try { localStorage.setItem(key(l), JSON.stringify({ at: Date.now(), s })); } catch { /* private mode */ } };
// The Worker shares one cached answer between everyone. If it is down, ask GitHub from this browser instead.
async function viaWorker(login) {
  try {
    const r = await fetch(`https://whichstar.vexocore.workers.dev/${login}.json`, { signal: AbortSignal.timeout(5000) });
    if (r.status === 404) throw { status: 404 };
    return r.ok ? await r.json() : null;
  } catch (e) { if (e.status === 404) throw e; return null; }
}
async function find(login) {
  const hit = cached(login);
  if (hit) return hit;
  try { const s = await viaWorker(login) ?? await fetchStats(login); keep(login, s); return s; }
  catch (e) { if (famous[login.toLowerCase()] && e.status !== 404) return famous[login.toLowerCase()]; throw e; }
}
function explain(e, login) {
  if (e.status === 404) return `There is no GitHub account called ${login}. Check the spelling.`;
  if (e.status === 422) return 'That is not a GitHub username. Use letters, numbers and hyphens only.';
  if (e.status === 403 || e.status === 429) {
    const m = e.reset ? Math.max(1, Math.ceil((e.reset - Date.now()) / 6e4)) : 60;
    return `GitHub allows about 20 lookups an hour from one connection and yours are used up. Try again in ${m} ${m === 1 ? 'minute' : 'minutes'}, or pick a name below.`;
  }
  return 'GitHub did not answer. Check your connection and try again.';
}

// ---------- result
function show(o, { real = true, focus = true } = {}) {
  current = real ? o : null;
  document.documentElement.style.setProperty('--star', o.rgb.map(v => Math.round(255 - (255 - v) * 0.75)).join(' '));
  view?.show(o);
  $('#intro').hidden = true; $('#result').hidden = false; $('.acts').hidden = !real;
  $('.who').textContent = real ? `${o.login} is ${article(o.name)}` : `What it takes: ${o.rule[0].toLowerCase()}${o.rule.slice(1)}`;
  $('.type').textContent = o.name; $('.line').textContent = o.line; $('.next').textContent = real ? o.next : '';
  const facts = real ? [['Class', o.spectral], ['Temperature', o.kelvin.toLocaleString('en-US') + ' K'], ['Brightness', sunsText(o.suns)], ['Age', `${(o.ageDays / 365.25).toFixed(1)} years`]] : [];
  $('.facts').replaceChildren(...facts.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
  $('label').textContent = real ? 'Look up someone else' : 'Your GitHub username';
  document.title = real ? `${o.login} is ${article(o.name)} ${o.name}` : 'Which star are you?';
  if (real) { snippets(o.login); chart(o); }
  if (focus) $('.type').focus({ preventScroll: true });
}
async function look(login, { push = true, focus = true } = {}) {
  login = login.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').replace(/\/.*$/, '');
  const mine = ++ticket, btn = $('.row button');
  $('#err').textContent = '';
  if (!login) { $('#err').textContent = 'Type a GitHub username first.'; $('#u').focus(); return; }
  btn.disabled = true; btn.textContent = 'Looking up';
  try {
    if (!LOGIN.test(login)) throw { status: 422 };
    const s = await find(login);
    if (mine !== ticket) return;
    if (push) history.pushState(null, '', '?u=' + s.login);
    show(observe(s), { focus }); $('#u').value = ''; scrollTo({ top: 0 });
  } catch (e) { if (mine === ticket) $('#err').textContent = explain(e, login); }
  finally { if (mine === ticket) { btn.disabled = false; btn.textContent = 'Find my star'; } }
}

// ---------- Hertzsprung-Russell diagram
function chart(you) {
  const svg = $('#hr'), narrow = innerWidth < 700, W = narrow ? 380 : 1100, H = narrow ? 480 : 560, f = narrow ? 13 : 16;
  const NS = 'http://www.w3.org/2000/svg';
  const s = (t, a, txt) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; return n; };
  const L = narrow ? 46 : 72, B = 58, lo = Math.log(2200), hi = Math.log(52000);
  const x = k => L + (hi - Math.log(k)) / (hi - lo) * (W - L - 16), y = r => H - B - Math.log10(1 + r) / 6.3 * (H - B - 16);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
  const defs = s('defs', {}), g = s('linearGradient', { id: 'heat' });
  [['0', '#6070ff'], ['.3', '#9cc0ff'], ['.55', '#fff0d4'], ['.7', '#ffce60'], ['.85', '#ff8a30'], ['1', '#ff421c']].forEach(([o, c]) => g.append(s('stop', { offset: o, 'stop-color': c })));
  defs.append(g); svg.append(defs, s('rect', { x: L, y: H - B + 8, width: W - L - 16, height: 5, rx: 2.5, fill: 'url(#heat)' }));
  for (const [r, t] of [[10, '10'], [1000, '1k'], [1e5, '100k']]) svg.append(s('line', { x1: L, x2: W - 16, y1: y(r), y2: y(r), stroke: '#2a3459' }), s('text', { x: L - 10, y: y(r) + 5, 'text-anchor': 'end', 'font-size': f, fill: '#c3c6d1' }, t));
  svg.append(s('text', { x: L, y: H - 18, 'font-size': f, fill: '#fff' }, 'Shipping all day'), s('text', { x: W - 16, y: H - 18, 'text-anchor': 'end', 'font-size': f, fill: '#fff' }, 'Quiet lately'), s('text', { x: L, y: 12, 'font-size': f, fill: '#fff' }, 'Stars and followers'));
  // Simulated main sequence, for context.
  for (let i = 0, a = 1; i < 260; i++) { a = a * 16807 % 2147483647; const u = a / 2147483647; a = a * 16807 % 2147483647; const v = a / 2147483647; const k = Math.exp(lo + 0.06 + (hi - lo - 0.3) * u ** 1.6); svg.append(s('circle', { cx: x(k), cy: y(10 ** (0.1 + 2.5 * u ** 1.1 + (v - .5) * .7) - 1), r: 1.3, fill: '#8b95bf', opacity: .5 })); }
  const pts = FAMOUS.filter(p => p.login !== you?.login && p.login !== 'shrijeetdev').map(observe), used = [];
  const put = (o, me) => {
    const cx = x(kelvin(o.rate)), cy = y(o.reach), c = `rgb(${o.rgb})`, size = me ? 20 : f, w = o.login.length * size * .52 + 18, right = cx + w > W - 8;
    let ty = cy + 5; const tx = right ? cx - w : cx;
    while (used.some(u => Math.abs(u.y - ty) < size + 1 && u.x < tx + w && tx < u.x + u.w)) ty += 4;
    used.push({ x: tx, y: ty, w });
    svg.append(s('circle', { cx, cy, r: me ? 22 : 10, fill: c, opacity: .22 }), s('circle', { cx, cy, r: me ? 9 : 4.5, fill: o.type === 'blackhole' ? '#000' : c, stroke: o.type === 'blackhole' ? '#ff9a4a' : 'none', 'stroke-width': 2 }),
      s('text', { x: cx + (right ? -(me ? 28 : 12) : me ? 28 : 12), y: ty, 'text-anchor': right ? 'end' : 'start', 'font-size': size, fill: me ? '#fff' : '#c3c6d1' }, o.login));
  };
  if (you) put(you, true);
  pts.forEach(p => put(p));
}

// ---------- share
async function picture() {
  await document.fonts.load('400 60px Jost');
  const W = 1200, H = 630, c = view ? view.snapshot(W, H, [0.5, 0]) : new OffscreenCanvas(W, H), g = c.getContext('2d'), o = current;
  const shade = g.createLinearGradient(0, 0, 760, 0); shade.addColorStop(0, 'rgba(0,0,0,.7)'); shade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = shade; g.fillRect(0, 0, W, H);
  const text = (t, x, y, px, fill = '#fff') => { g.font = `400 ${px}px Jost, Futura, sans-serif`; g.fillStyle = fill; g.fillText(t, x, y); };
  text(`${o.login} is ${article(o.name)}`, 64, 150, 34, '#d5d6dc');
  let px = 112; g.letterSpacing = '-4px'; do { g.font = `400 ${--px}px Jost`; } while (g.measureText(o.name).width > 640);
  text(o.name, 58, 262, px); g.letterSpacing = '0px';
  let row = '', y = 326; for (const w of o.line.split(' ')) { g.font = '400 32px Jost'; if (g.measureText(row + w).width > 520) { text(row, 64, y, 32); row = ''; y += 42; } row += w + ' '; } text(row, 64, y, 32);
  text(`${o.spectral}     ${o.kelvin.toLocaleString('en-US')} K     ${sunsText(o.suns)}`, 64, 500, 28);
  text('shrijeetdev.github.io/whichstar', 64, 566, 26, '#c3c6d1');
  return c.convertToBlob({ type: 'image/png' });
}
const flash = (b, t) => { const was = b.dataset.was ||= b.textContent; b.textContent = t; clearTimeout(b.timer); b.timer = setTimeout(() => b.textContent = was, 1800); };
const copy = async (b, t) => { try { await navigator.clipboard.writeText(t); flash(b, 'Copied'); } catch { flash(b, 'Copy blocked by browser'); } };
$('#save').onclick = async e => {
  const b = e.currentTarget, name = `${current.login}-star.png`, blob = await picture(), file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { /* closed */ } return; }
  const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); flash(b, 'Image saved');
};
$('#link').onclick = e => copy(e.currentTarget, `https://shrijeetdev.github.io/whichstar/s/${current.type}/?u=${current.login}`);
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copy(b, $('#' + b.dataset.copy).textContent));

function snippets(login) {
  $('#wf').textContent = `name: My star
on:
  schedule: [{ cron: '${login.length * 7 % 60} 3 * * *' }]
  workflow_dispatch:
permissions:
  contents: write
jobs:
  star:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: shrijeetdev/whichstar@main
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add star.svg
          git diff --cached --quiet || (git commit -m "Update my star" && git push)
`;
  $('#md').textContent = '[![My GitHub star](./star.svg)](https://shrijeetdev.github.io/whichstar/?u=' + login + ')';
}

// ---------- start
$('#ask').onsubmit = e => { e.preventDefault(); look($('#u').value); };
['torvalds', 'antirez', 'gaearon', 'octocat'].forEach((n, i, a) => $('#famous').append(el('button', { type: 'button', textContent: n, onclick: () => { history.pushState(null, '', '?u=' + n); $('#err').textContent = ''; ticket++; show(observe(famous[n])); } }), i < a.length - 2 ? ', ' : i === a.length - 2 ? ' or ' : ''));
for (const [type, s] of Object.entries(SAMPLES)) {
  const o = observe(s), d = { nebula: 30, protostar: 20, browndwarf: 14, reddwarf: 16, sunlike: 24, bluestar: 28, wolfrayet: 24, redgiant: 42, bluegiant: 40, redsuper: 56, bluesuper: 52, pulsar: 9, whitedwarf: 11, neutron: 7, supernova: 30, blackhole: 26 }[type], dot = el('i'), c = `rgb(${o.rgb})`;
  dot.style.cssText = `width:${d}px;height:${d}px;` + (type === 'blackhole' ? 'background:#000;box-shadow:0 0 0 3px #ff9a4a,0 0 16px 4px #ff7a2f88' : type === 'nebula' ? 'background:radial-gradient(circle at 30% 40%,#e0527e,#3d7fb8);filter:blur(6px)' : type === 'supernova' ? 'background:radial-gradient(#fff 8%,#7fa8ff 30%,#4456b0 60%,#ff6a3d)' : `background:${c};box-shadow:0 0 ${d / 2 + 4}px ${c}`);
  $('#kinds').append(el('li', {}, el('button', { type: 'button', onclick: () => { ticket++; history.pushState(null, '', './#' + type); show(o, { real: false }); scrollTo({ top: 0 }); } }, dot, el('span', {}, el('b', { textContent: TYPES[type].name }), el('span', { textContent: o.rule })))));
}
function route(first) {
  const u = new URLSearchParams(location.search).get('u'), k = location.hash.slice(1);
  if (u) { if (first) view?.show(observe(SAMPLES.nebula)); look(u, { push: false, focus: false }); }
  else if (Object.hasOwn(SAMPLES, k)) show(observe(SAMPLES[k]), { real: false, focus: false });
  else if (first || !location.hash) { view?.show(observe(SAMPLES.sunlike)); $('#intro').hidden = false; $('#result').hidden = $('.acts').hidden = true; $('label').textContent = 'GitHub username'; }
}
addEventListener('popstate', () => route(false));
let wide = innerWidth < 700; addEventListener('resize', () => { if (wide !== (wide = innerWidth < 700)) chart(current); });
snippets('YOUR-USERNAME'); chart(null); route(true);

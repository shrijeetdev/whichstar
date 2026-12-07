// The whole idea in one file. A GitHub account has two numbers astronomers would recognise:
//   temperature = how hard you are shipping (public events per day, last 30 days)
//   luminosity  = how far your work reaches (stars received + followers)
// Put those on a Hertzsprung-Russell diagram, add age and silence, and you get a star.

const DAY = 864e5;
// Loose enough for legacy (a--b, a-) and enterprise (a_corp) names, still no character that means anything to a shell, URL or SVG.
export const LOGIN = /^[a-z\d][a-z\d_-]{0,50}$/i;

export const TYPES = {
  nebula:      { name: 'Nebula',           line: 'Gas, dust and good intentions. Nothing has ignited yet.', next: 'Push one public repo and gravity does the rest.', rule: 'No public work yet' },
  protostar:   { name: 'Protostar',        line: 'Still collapsing, already warm. Everyone you admire looked like this once.', next: 'Keep burning past your first year to join the main sequence.', rule: 'Account under a year old' },
  browndwarf:  { name: 'Brown dwarf',      line: 'Plenty of mass, all of it borrowed. Forks alone never light the core.', next: 'Start one repo of your own to ignite.', rule: 'Only forks' },
  reddwarf:    { name: 'Red dwarf',        line: 'Slow burn. You will still be here when the giants are gone.', next: 'Ship a little most days to warm up to a Sun-like star.', rule: 'Under 0.7 public events a day' },
  sunlike:     { name: 'Sun-like star',    line: 'Steady, warm, and something probably depends on you.', next: 'Five events a day turns you blue.', rule: '0.7 to 5 events a day' },
  bluestar:    { name: 'Blue star',        line: 'Burning hot and fast. Magnificent. Please also sleep.', next: 'Reach 1,000 stars and followers to swell into a giant.', rule: 'Over 5 events a day' },
  wolfrayet:   { name: 'Wolf-Rayet star',  line: 'So hot you are blowing your own outer layers into space. Is that you, or your agents?', next: 'Nothing burns like this for long.', rule: 'Over 25 events a day' },
  redgiant:    { name: 'Red giant',        line: 'Huge, warm, and cooling gracefully. Your glow still reaches everyone.', next: 'Pick up the pace to burn blue again.', rule: 'Reach over 1,000, taking it easy' },
  bluegiant:   { name: 'Blue giant',       line: 'Big and still accelerating. Visible from other ecosystems.', next: 'Pass 30,000 reach to become a supergiant.', rule: 'Reach over 1,000, shipping hard' },
  redsuper:    { name: 'Red supergiant',   line: 'Enormous. Half the sky is lit by things you shipped years ago.', next: 'Stars this size only leave one way: loudly.', rule: 'Reach over 30,000, taking it easy' },
  bluesuper:   { name: 'Blue supergiant',  line: 'One of the brightest things in the sky, and somehow still shipping.', next: 'Past 300,000 reach, light stops escaping.', rule: 'Reach over 30,000, shipping hard' },
  pulsar:      { name: 'Pulsar',           line: 'One signal, perfectly timed, heard across the galaxy.', next: 'Land a second hit to become a giant.', rule: 'One repo holds 80% of 1,000+ stars' },
  whitedwarf:  { name: 'White dwarf',      line: 'The burning stopped. The glow did not.', next: 'A single public commit can reignite you.', rule: 'Quiet for over a year' },
  neutron:     { name: 'Neutron star',     line: 'Silent for a year, and still too dense to ignore.', next: 'Any movement from you would be detected worldwide.', rule: 'Quiet for a year, reach over 1,000' },
  supernova:   { name: 'Supernova',        line: 'You went off this year. People saw it in daylight.', next: 'What you leave behind decides what you become.', rule: 'A third of your 1,000+ stars came from repos under a year old' },
  blackhole:   { name: 'Black hole',       line: 'Whole ecosystems orbit you. Pull requests fall in and time slows down.', next: 'There is no next. There is only more mass.', rule: 'Reach over 300,000' },
};

export function classify(s) {
  const reach = s.stars + s.followers;
  const { rate, idleDays: idle, ageDays, own, forks } = s;
  if (reach >= 3e5) return 'blackhole';
  if (!own && !forks && reach < 1000 && rate === 0) return 'nebula';
  if (s.newStars >= 1000 && s.newStars / s.stars >= 1 / 3) return 'supernova';
  if (idle > 365) return reach >= 1000 ? 'neutron' : 'whitedwarf';
  if (!own && forks && reach < 1000 && rate < 0.7) return 'browndwarf';
  if (s.stars >= 1000 && s.topStars / s.stars >= 0.8) return 'pulsar';
  if (reach >= 3e4) return rate >= 3 ? 'bluesuper' : 'redsuper';
  if (reach >= 1000) return rate >= 3 ? 'bluegiant' : 'redgiant';
  if (rate >= 25) return 'wolfrayet';
  if (ageDays < 365) return 'protostar';
  if (rate >= 5) return 'bluestar';
  return rate >= 0.7 ? 'sunlike' : 'reddwarf';
}

// events/day -> kelvin, interpolated in log space. One or two events a day is the Sun.
const SCALE = [[0, 2700], [0.2, 3300], [0.7, 5000], [1.5, 5772], [5, 10000], [25, 32000], [100, 50000]];
export function kelvin(rate) {
  for (let i = 1; i < SCALE.length; i++) {
    const [r0, k0] = SCALE[i - 1], [r1, k1] = SCALE[i];
    if (rate <= r1) return Math.round(k0 * (k1 / k0) ** ((rate - r0) / (r1 - r0)) / 10) * 10;
  }
  return 50000;
}

const BANDS = [['O', 30000, 50000], ['B', 10000, 30000], ['A', 7500, 10000], ['F', 6000, 7500], ['G', 5200, 6000], ['K', 3700, 5200], ['M', 2400, 3700]];
export function spectral(k, reach) {
  const [c, lo, hi] = BANDS.find(b => k >= b[1]) || BANDS[6];
  const sub = Math.min(9, Math.max(0, Math.floor(10 * (hi - k) / (hi - lo))));
  return c + sub + (reach >= 3e4 ? 'Ia' : reach >= 1000 ? 'III' : 'V');
}

// Star colours pushed the way textbooks push them: true blackbody red looks like weak tea.
const HUES = [[1800, 150, 52, 34], [2700, 255, 66, 28], [3600, 255, 112, 42], [4600, 255, 156, 62], [5772, 255, 206, 96], [7500, 255, 240, 212], [10000, 196, 218, 255], [15000, 142, 184, 255], [32000, 96, 142, 255], [50000, 120, 112, 255]];
export function colour(k) {
  const i = Math.max(1, HUES.findIndex(h => k <= h[0])), a = HUES[i - 1], b = HUES[i];
  const t = Math.min(1, Math.max(0, (k - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * t));
}

export function summarise(user, repos, events, now = Date.now()) {
  const mine = repos.filter(r => !r.fork);
  const sum = l => l.reduce((a, r) => a + r.stargazers_count, 0);
  const t = d => new Date(d).getTime();
  const month = events.filter(e => now - t(e.created_at) < 30 * DAY);
  // The API returns at most 100 events per page: if all 100 are recent, measure the span they cover.
  const span = month.length >= 100 ? Math.max(0.5, (now - t(month.at(-1).created_at)) / DAY) : 30;
  const last = Math.max(0, ...events.map(e => t(e.created_at)), ...mine.map(r => t(r.pushed_at || r.created_at)));
  return {
    login: user.login, id: user.id, followers: user.followers,
    stars: sum(mine), topStars: Math.max(0, ...mine.map(r => r.stargazers_count)),
    newStars: sum(mine.filter(r => now - t(r.created_at) < 365 * DAY)),
    own: mine.length, forks: repos.length - mine.length,
    rate: Math.round(month.length / span * 100) / 100,
    ageDays: Math.floor((now - t(user.created_at)) / DAY),
    idleDays: Math.max(0, Math.floor((now - (last || t(user.created_at))) / DAY)),
  };
}

// A type named after a colour has to be that colour.
const tint = (type, k) => type.startsWith('blue') ? Math.max(k, 11000) : type.startsWith('red') ? Math.min(k, 3700) : k;

export function observe(stats) {
  const type = classify(stats), reach = stats.stars + stats.followers;
  // Remnants are hot whatever their owner is doing; that is what makes them remnants.
  const k = { whitedwarf: 12000, neutron: 40000, pulsar: 30000, supernova: 20000, protostar: 3600, browndwarf: 1800, nebula: 8000 }[type] ?? tint(type, kelvin(stats.rate));
  return {
    ...stats, type, ...TYPES[type], reach, kelvin: k, rgb: colour(k),
    spectral: { whitedwarf: 'DA', neutron: 'NS', pulsar: 'PSR', supernova: 'SN II', blackhole: 'BH', nebula: 'H II', browndwarf: 'T5', wolfrayet: 'WN5', protostar: 'YSO' }[type] ?? spectral(k, reach),
    suns: (Math.max(reach, 0.3) / 10) ** 1.5,
    lightYears: Math.max(0.1, Math.round(stats.ageDays / 36.525) / 10),
  };
}

export async function fetchStats(login, { token, fetch: f = fetch } = {}) {
  if (!LOGIN.test(login)) throw Object.assign(new Error('invalid'), { status: 422 });
  const get = async path => {
    const r = await f('https://api.github.com' + path, { headers: { accept: 'application/vnd.github+json', ...(token && { authorization: `Bearer ${token}` }) } });
    if (!r.ok) throw Object.assign(new Error(`GitHub answered ${r.status}`), { status: r.status, reset: +r.headers.get('x-ratelimit-reset') * 1000 });
    return r.json();
  };
  const user = await get(`/users/${login}`);
  const [repos, events] = await Promise.all([
    get(`/users/${login}/repos?per_page=100&sort=pushed`),
    get(`/users/${login}/events/public?per_page=100`),
  ]);
  // Over 100 repos: the pushed-first page misses old hits, so ask for the most starred too.
  if (user.public_repos > 100) {
    const top = await get(`/search/repositories?q=user:${login}&sort=stars&per_page=100`).catch(() => ({ items: [] }));
    const seen = new Set(repos.map(r => r.id));
    repos.push(...top.items.filter(r => !seen.has(r.id)));
  }
  return summarise(user, repos, events);
}

export const short = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'k' : String(n);
export function sunsText(x) {
  if (x < 0.1) return 'Faint, but there';
  const n = x >= 1e9 ? +(x / 1e9).toPrecision(2) + ' billion' : x >= 1e6 ? +(x / 1e6).toPrecision(2) + ' million' : x >= 10 ? Math.round(x).toLocaleString('en-US') : +x.toFixed(1);
  return `${n} ${x === 1 ? 'Sun' : 'Suns'}`;
}
// Deterministic randomness, so the same account always looks the same.
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

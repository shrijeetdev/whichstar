// Adds everyone with an open "Add my star" issue to the sky, then replies and closes the issue.
// Security: the only thing read from an issue is its exact title and its author's login, both
// checked below. Nothing a visitor types reaches a shell, a file path or the SVG.
// Two phases so a star is only announced after the sky has been pushed:
//   node run.mjs        -> update sky.json and sky.svg, remember who to answer
//   node reply/run.mjs  -> answer and close their issues
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchStats, observe, LOGIN } from '../src/engine.js';
import { card } from '../src/card.js';
import { sky } from '../src/sky.js';
import { request } from './api.mjs';

const { INPUT_PATH: dir, INPUT_TOKEN: token, INPUT_BRANCH: branch, GITHUB_REPOSITORY: repo, GITHUB_REPOSITORY_OWNER: ownerLogin, RUNNER_TEMP: tmp, GITHUB_EVENT_NAME: event, GITHUB_RUN_NUMBER: run = 0 } = process.env;
const REFRESH = 250; // people refreshed per daily run, well inside the token's 1,000 requests an hour
const file = join(dir, 'sky.json');
const pick = o => ({ login: o.login, id: o.id, type: o.type, kelvin: o.kelvin });
const cardPath = login => join(dir, 'cards', `${login.toLowerCase()}.svg`);
// The login is checked by LOGIN inside fetchStats and again here, so it is safe as a file name.
async function look(login) {
  const o = observe(await fetchStats(login, { token }));
  if (!LOGIN.test(o.login)) throw new Error('unexpected login');
  writeFileSync(cardPath(o.login), card(o));
  return o;
}
mkdirSync(join(dir, 'cards'), { recursive: true });

let stars = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
const owner = pick(await look(ownerLogin));
stars = [owner, ...stars.slice(1)];

// Once a day, bring existing visitors up to date, a batch at a time.
if (event === 'schedule') {
  const guests = stars.length - 1, n = Math.min(REFRESH, guests);
  for (let k = 0; k < n; k++) {
    const i = 1 + (run * REFRESH + k) % guests;
    try { const o = await look(stars[i].login); if (o.id === stars[i].id) stars[i] = pick(o); } catch (e) { console.log(`Kept the old card for visitor ${i}: ${e.message}`); if (e.status === 403 || e.status === 429) break; }
  }
}

const issues = await request(token, `/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100`);
const replies = [];
for (const { number, title, user, pull_request } of issues) {
  const want = title.trim().toLowerCase();
  if (pull_request || user.type !== 'User' || !LOGIN.test(user.login) || !['add my star', 'remove my star'].includes(want)) continue;
  const i = stars.findIndex((s, n) => n > 0 && s.id === user.id);
  if (want === 'remove my star') {
    if (i > 0) { rmSync(cardPath(stars[i].login), { force: true }); stars.splice(i, 1); }
    replies.push({ number, body: 'Your star has been removed from the sky.' });
    continue;
  }
  try {
    const o = await look(user.login);
    if (user.id !== owner.id) i > 0 ? stars[i] = pick(o) : stars.push(pick(o));
    replies.push({ number, body: `You are a **${o.name}** (${o.spectral}). ${o.line}\n\nYour star is in the sky now. Want it on your own profile? Paste this line into your README. The card updates itself.\n\n\`\`\`md\n[![My GitHub star](https://raw.githubusercontent.com/${repo}/${branch}/${dir}/cards/${o.login.toLowerCase()}.svg)](https://shrijeetdev.github.io/whichstar/s/${o.type}/?u=${o.login})\n\`\`\`\n\nChanged your mind? Open an issue titled "Remove my star".` });
  } catch (e) { console.log(`Skipped #${number}: ${e.message}. It stays open and will be retried.`); }
}

mkdirSync(dir, { recursive: true });
writeFileSync(file, '[\n' + stars.map(s => JSON.stringify(s)).join(',\n') + '\n]\n');
writeFileSync(join(dir, 'sky.svg'), sky(stars));
writeFileSync(join(tmp, 'sky-replies.json'), JSON.stringify(replies));
console.log(`${stars.length - 1} visitors in the sky, ${replies.length} issues handled.`);

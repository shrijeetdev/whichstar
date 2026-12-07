// Adds everyone with an open "Add my star" issue to the sky, then replies and closes the issue.
// Security: the only thing read from an issue is its exact title and its author's login, both
// checked below. Nothing a visitor types reaches a shell, a file path or the SVG.
// Two phases so a star is only announced after the sky has been pushed:
//   node run.mjs        -> update sky.json and sky.svg, remember who to answer
//   node reply/run.mjs  -> answer and close their issues
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchStats, observe, LOGIN } from '../src/engine.js';
import { sky } from '../src/sky.js';
import { request } from './api.mjs';

const { INPUT_PATH: dir, INPUT_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_REPOSITORY_OWNER: ownerLogin, RUNNER_TEMP: tmp } = process.env;
const file = join(dir, 'sky.json');
const pick = o => ({ login: o.login, id: o.id, type: o.type, kelvin: o.kelvin });
const look = async login => observe(await fetchStats(login, { token }));

let stars = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
const owner = pick(await look(ownerLogin));
stars = [owner, ...stars.slice(1)];

const issues = await request(token, `/repos/${repo}/issues?state=open&sort=created&direction=asc&per_page=100`);
const replies = [];
for (const { number, title, user, pull_request } of issues) {
  const want = title.trim().toLowerCase();
  if (pull_request || user.type !== 'User' || !LOGIN.test(user.login) || !['add my star', 'remove my star'].includes(want)) continue;
  const i = stars.findIndex((s, n) => n > 0 && s.id === user.id);
  if (want === 'remove my star') {
    if (i > 0) stars.splice(i, 1);
    replies.push({ number, body: 'Your star has been removed from the sky.' });
    continue;
  }
  try {
    const o = await look(user.login);
    if (user.id !== owner.id) i > 0 ? stars[i] = pick(o) : stars.push(pick(o));
    replies.push({ number, body: `You are a **${o.name}** (${o.spectral}). ${o.line}\n\nYour star is in the sky now. See it up close: https://shrijeetdev.github.io/whichstar/?u=${o.login}\n\nChanged your mind? Open an issue titled "Remove my star".` });
  } catch (e) { console.log(`Skipped #${number}: ${e.message}. It stays open and will be retried.`); }
}

mkdirSync(dir, { recursive: true });
writeFileSync(file, '[\n' + stars.map(s => JSON.stringify(s)).join(',\n') + '\n]\n');
writeFileSync(join(dir, 'sky.svg'), sky(stars));
writeFileSync(join(tmp, 'sky-replies.json'), JSON.stringify(replies));
console.log(`${stars.length - 1} visitors in the sky, ${replies.length} issues handled.`);

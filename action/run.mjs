// Writes your star card. No dependencies, nothing to install.
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fetchStats, observe } from '../src/engine.js';
import { card } from '../src/card.js';

const { INPUT_USERNAME: login, INPUT_PATH: path, INPUT_TOKEN: token } = process.env;
const star = observe(await fetchStats(login, { token }));
mkdirSync(dirname(path), { recursive: true });
writeFileSync(path, card(star));
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `type=${star.type}\n`);
console.log(`${star.login} is a ${star.name} (${star.spectral}). Saved to ${path}`);

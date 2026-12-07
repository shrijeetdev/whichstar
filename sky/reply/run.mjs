import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { request } from '../api.mjs';

const { INPUT_TOKEN: token, GITHUB_REPOSITORY: repo, RUNNER_TEMP: tmp } = process.env;
for (const { number, body } of JSON.parse(readFileSync(join(tmp, 'sky-replies.json'), 'utf8'))) {
  await request(token, `/repos/${repo}/issues/${number}/comments`, 'POST', { body });
  await request(token, `/repos/${repo}/issues/${number}`, 'PATCH', { state: 'closed' });
}

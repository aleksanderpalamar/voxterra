import { execFile } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { planRelease, ReleaseAction } from './releasePlan.js';

const execFileAsync = promisify(execFile);

async function packageVersion() {
  const manifest = JSON.parse(await readFile('package.json', 'utf8'));
  return String(manifest.version ?? '');
}

async function releasedTags() {
  const { stdout } = await execFileAsync('gh', [
    'release', 'list', '--exclude-drafts', '--limit', '1000', '--json', 'tagName', '--jq', '.[].tagName',
  ]);
  return stdout.split('\n').filter(Boolean);
}

async function writeOutputs(outputs) {
  const target = process.env.GITHUB_OUTPUT;
  if (!target) throw new Error('GITHUB_OUTPUT não definido.');
  const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}\n`);
  await appendFile(target, lines.join(''));
}

async function main() {
  const version = await packageVersion();
  const plan = planRelease(version, await releasedTags());
  if (plan.action === ReleaseAction.Reject) {
    console.error(`Release recusada: ${plan.reason}`);
    return 1;
  }
  await writeOutputs({ version, action: plan.action });
  const message = plan.action === ReleaseAction.Publish ? 'será publicada' : 'já publicada; nada a fazer';
  console.log(`${plan.tag}: ${message}.`);
  return 0;
}

main().then(
  (code) => { process.exitCode = code; },
  (error) => {
    console.error(`Release recusada: ${error.message}`);
    process.exitCode = 1;
  },
);

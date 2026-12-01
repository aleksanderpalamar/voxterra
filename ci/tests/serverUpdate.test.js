import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, readFileSync, readlinkSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, withTempDir } from './shell.js';

const script = fileURLToPath(new URL('../../deploy/voxterra-update.sh', import.meta.url));

function publish(dir, version, { tamper = false, rootMode = 0o755 } = {}) {
  const site = join(dir, 'site', version);
  const assets = join(dir, 'releases', 'download', `v${version}`);
  mkdirSync(site, { recursive: true });
  mkdirSync(assets, { recursive: true });
  writeFileSync(join(site, 'index.html'), `<p>${version}</p>`);
  writeFileSync(join(site, 'VERSION'), `${version}\n`);
  chmodSync(site, rootMode);
  run('tar', ['-czf', join(assets, 'voxterra.tar.gz'), '-C', site, '.']);
  run('bash', ['-c', 'sha256sum voxterra.tar.gz > SHA256SUMS'], { cwd: assets });
  if (tamper) writeFileSync(join(assets, 'voxterra.tar.gz'), 'adulterado');
  setLatest(dir, version);
}

function setLatest(dir, text) {
  const latest = join(dir, 'releases', 'latest', 'download');
  mkdirSync(latest, { recursive: true });
  writeFileSync(join(latest, 'VERSION'), `${text}\n`);
}

function update(dir, env = {}) {
  return run('bash', [script], {
    env: {
      VOXTERRA_RELEASES_URL: `file://${join(dir, 'releases')}`,
      VOXTERRA_ROOT: join(dir, 'root'),
      ...env,
    },
  });
}

function activePage(dir) {
  return readFileSync(join(dir, 'root', 'current', 'index.html'), 'utf8');
}

test('instala a última release e aponta current para ela', () => withTempDir((dir) => {
  publish(dir, '1.0.0');
  const result = update(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(activePage(dir), '<p>1.0.0</p>');
  assert.equal(readlinkSync(join(dir, 'root', 'current')), 'releases/1.0.0');
}));

test('não reinstala a versão que já está ativa', () => withTempDir((dir) => {
  publish(dir, '1.0.0');
  update(dir);
  const result = update(dir);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /já está ativo/);
}));

test('troca para uma versão nova', () => withTempDir((dir) => {
  publish(dir, '1.0.0');
  update(dir);
  publish(dir, '1.1.0');
  assert.equal(update(dir).status, 0);
  assert.equal(activePage(dir), '<p>1.1.0</p>');
}));

test('recusa pacote com hash divergente e mantém a versão ativa', () => withTempDir((dir) => {
  publish(dir, '1.0.0');
  update(dir);
  publish(dir, '1.1.0', { tamper: true });
  assert.notEqual(update(dir).status, 0);
  assert.equal(activePage(dir), '<p>1.0.0</p>');
  assert.ok(!existsSync(join(dir, 'root', 'releases', '1.1.0')));
}));

test('recusa VERSION fora do SemVer', () => withTempDir((dir) => {
  setLatest(dir, '../1.0.0');
  const result = update(dir);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /inválida/);
}));

test('mantém apenas as últimas releases configuradas', () => withTempDir((dir) => {
  for (const version of ['1.0.0', '1.1.0', '1.2.0', '1.10.0']) {
    publish(dir, version);
    assert.equal(update(dir, { VOXTERRA_KEEP: '2' }).status, 0);
  }
  const kept = readdirSync(join(dir, 'root', 'releases')).sort();
  assert.deepEqual(kept, ['1.10.0', '1.2.0']);
  assert.equal(activePage(dir), '<p>1.10.0</p>');
}));

test('deixa a release instalada legível pelo nginx mesmo com raiz restrita no pacote', () => withTempDir((dir) => {
  publish(dir, '1.0.0', { rootMode: 0o700 });
  assert.equal(update(dir).status, 0);
  const mode = statSync(join(dir, 'root', 'releases', '1.0.0')).mode & 0o777;
  assert.equal(mode, 0o755);
}));

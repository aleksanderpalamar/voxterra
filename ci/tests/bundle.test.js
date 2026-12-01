import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, withTempDir } from './shell.js';

const script = fileURLToPath(new URL('../bundle.sh', import.meta.url));

function bundle(version, out) {
  return run('bash', [script, version, out]);
}

function listing(out) {
  return run('tar', ['-tzf', join(out, 'voxterra.tar.gz')]).stdout.split('\n');
}

test('bundle empacota somente os arquivos servidos pelo jogo', () => withTempDir((dir) => {
  assert.equal(bundle('1.2.3', dir).status, 0);
  const files = listing(dir);
  for (const expected of ['./index.html', './game.js', './style.css', './VERSION', './LICENSE']) {
    assert.ok(files.includes(expected), expected);
  }
  assert.ok(files.some((file) => file.startsWith('./src/')));
  assert.ok(files.some((file) => file.startsWith('./styles/')));
  assert.ok(!files.some((file) => /^\.\/(tests|ci|deploy|docs)\//.test(file)));
  assert.ok(!files.some((file) => file.endsWith('.md')));
}));

test('bundle grava a versão e hashes verificáveis', () => withTempDir((dir) => {
  assert.equal(bundle('1.2.3', dir).status, 0);
  assert.equal(readFileSync(join(dir, 'VERSION'), 'utf8'), '1.2.3\n');
  assert.equal(run('sha256sum', ['--check', '--strict', 'SHA256SUMS'], { cwd: dir }).status, 0);
}));

test('bundle gera o mesmo pacote para o mesmo commit', () => withTempDir((dir) => {
  bundle('1.2.3', join(dir, 'a'));
  bundle('1.2.3', join(dir, 'b'));
  const sums = (name) => readFileSync(join(dir, name, 'SHA256SUMS'), 'utf8');
  assert.equal(sums('a'), sums('b'));
}));

test('bundle publica a raiz do pacote legível pelo servidor web', () => withTempDir((dir) => {
  assert.equal(bundle('1.2.3', dir).status, 0);
  const root = run('tar', ['-tvzf', join(dir, 'voxterra.tar.gz')]).stdout.split('\n')[0];
  assert.match(root, /^drwxr-xr-x .* \.\/$/);
}));

test('bundle recusa versão fora do SemVer', () => withTempDir((dir) => {
  const result = bundle('v1.2', dir);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /MAJOR\.MINOR\.PATCH/);
}));

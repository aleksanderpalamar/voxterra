import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions, parseVersion } from '../semver.js';
import { planRelease, ReleaseAction } from '../releasePlan.js';

test('parseVersion aceita MAJOR.MINOR.PATCH canônico', () => {
  assert.deepEqual(parseVersion('1.20.3'), [1, 20, 3]);
  assert.deepEqual(parseVersion('0.0.0'), [0, 0, 0]);
});

test('parseVersion recusa zeros iniciais, prefixos e sufixos', () => {
  for (const text of ['01.0.0', 'v1.0.0', '1.0', '1.0.0-beta', '1.0.0+build', ' 1.0.0', '']) {
    assert.equal(parseVersion(text), null, text);
  }
});

test('compareVersions ordena numericamente cada componente', () => {
  assert.equal(compareVersions([1, 10, 0], [1, 9, 9]), 1);
  assert.equal(compareVersions([1, 0, 0], [2, 0, 0]), -1);
  assert.equal(compareVersions([3, 2, 1], [3, 2, 1]), 0);
});

test('planRelease publica uma versão nova maior que as existentes', () => {
  const plan = planRelease('1.1.0', ['v1.0.0', 'v0.9.0']);
  assert.equal(plan.action, ReleaseAction.Publish);
  assert.equal(plan.tag, 'v1.1.0');
});

test('planRelease publica a primeira versão sem releases anteriores', () => {
  assert.equal(planRelease('1.0.0', []).action, ReleaseAction.Publish);
});

test('planRelease ignora versão já publicada', () => {
  assert.equal(planRelease('1.0.0', ['v1.0.0']).action, ReleaseAction.Skip);
});

test('planRelease recusa versão inválida no package.json', () => {
  const plan = planRelease('1.0', []);
  assert.equal(plan.action, ReleaseAction.Reject);
  assert.match(plan.reason, /MAJOR\.MINOR\.PATCH/);
});

test('planRelease recusa versão menor que uma já publicada', () => {
  const plan = planRelease('1.0.1', ['v1.1.0']);
  assert.equal(plan.action, ReleaseAction.Reject);
  assert.match(plan.reason, /v1\.1\.0/);
});

test('planRelease desconsidera tags fora do padrão de versão', () => {
  assert.equal(planRelease('1.0.0', ['nightly', 'v9']).action, ReleaseAction.Publish);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStoredFlag } from '../src/persistence/storedFlag.js';

class FakeStorage {
  constructor(entries = {}) {
    this.entries = { ...entries };
  }

  getItem(key) {
    return this.entries[key] ?? null;
  }

  setItem(key, value) {
    this.entries[key] = value;
  }
}

const brokenStorage = {
  getItem() { throw new Error('bloqueado'); },
  setItem() { throw new Error('bloqueado'); },
};

test('createStoredFlag usa o padrão quando nada foi salvo', () => {
  assert.equal(createStoredFlag(new FakeStorage(), 'hud', true).load(), true);
  assert.equal(createStoredFlag(new FakeStorage(), 'hud', false).load(), false);
});

test('createStoredFlag grava e relê o valor', () => {
  const storage = new FakeStorage();
  createStoredFlag(storage, 'hud', true).save(false);
  assert.equal(createStoredFlag(storage, 'hud', true).load(), false);
});

test('createStoredFlag ignora valores desconhecidos', () => {
  assert.equal(createStoredFlag(new FakeStorage({ hud: 'talvez' }), 'hud', true).load(), true);
});

test('createStoredFlag segue funcionando com armazenamento bloqueado ou ausente', () => {
  for (const storage of [brokenStorage, undefined]) {
    const flag = createStoredFlag(storage, 'hud', true);
    assert.equal(flag.load(), true);
    assert.doesNotThrow(() => flag.save(false));
  }
});

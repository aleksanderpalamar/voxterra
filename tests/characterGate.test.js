import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterGate } from '../src/game/characterGate.js';
import { RANGER } from './characterFixtures.js';

class FakeCreator {
  open(callbacks) {
    this.callbacks = callbacks;
  }
}

function setup(character = null) {
  const events = [];
  const creator = new FakeCreator();
  const gate = new CharacterGate({
    character,
    creator,
    startScreen: { hide: () => events.push('hide'), show: () => events.push('show') },
    autosave: { setCharacter: (value) => events.push(['character', value]), saveNow: async () => events.push('save') },
  });
  return { gate, creator, events };
}

test('com personagem, entra direto no mundo', () => {
  const { gate, creator, events } = setup(RANGER);
  let entered = 0;
  gate.enter(() => { entered += 1; });
  assert.equal(entered, 1);
  assert.equal(creator.callbacks, undefined);
  assert.deepEqual(events, []);
});

test('sem personagem, abre o criador no lugar do menu', () => {
  const { gate, creator, events } = setup();
  let entered = 0;
  gate.enter(() => { entered += 1; });
  assert.equal(entered, 0);
  assert.ok(creator.callbacks);
  assert.deepEqual(events, ['hide']);
});

test('ao concluir, guarda e salva o personagem e então entra no mundo', () => {
  const { gate, creator, events } = setup();
  let entered = 0;
  gate.enter(() => { entered += 1; });
  creator.callbacks.onComplete(RANGER);
  assert.equal(gate.character, RANGER);
  assert.equal(entered, 1);
  assert.deepEqual(events, ['hide', ['character', RANGER], 'save']);
});

test('ao cancelar, volta ao menu sem personagem', () => {
  const { gate, creator, events } = setup();
  gate.enter(() => assert.fail('não deveria entrar no mundo'));
  creator.callbacks.onCancel();
  assert.equal(gate.character, null);
  assert.deepEqual(events, ['hide', 'show']);
});

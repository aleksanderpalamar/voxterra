import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterSession } from '../src/game/characterSession.js';
import { Species } from '../src/character/species.js';
import { RANGER } from './characterFixtures.js';

const ORC = { ...RANGER, species: Species.ORC, lineage: null, skillChoice: null };

function setup() {
  const calls = { statuses: [], settings: [], multipliers: [] };
  const hud = {
    setCharacter: (character) => { calls.character = character; },
    setAbilityStatus: (text) => calls.statuses.push(text),
    toggleSheet: () => { calls.toggled = true; },
    closeSheet: () => { calls.closed = true; },
  };
  const player = {
    setSettings: (settings) => calls.settings.push(settings),
    setSpeedMultiplier: (value) => calls.multipliers.push(value),
  };
  return { calls, session: new CharacterSession({ hud, player }) };
}

test('activate mostra o personagem e aplica o movimento dele ao jogador', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  assert.equal(calls.character, RANGER);
  assert.equal(calls.settings.length, 1);
  assert.ok(calls.settings[0].walkSpeed > 4.6);
  assert.deepEqual(calls.statuses, [null]);
});

test('activate repetido com o mesmo personagem não reaplica nada', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  session.activate(RANGER);
  assert.equal(calls.settings.length, 1);
});

test('sem Adrenaline Rush, a tecla de arrancada não faz nada', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  session.triggerRush();
  session.update(0.1);
  assert.deepEqual(calls.multipliers, [1]);
});

test('Orc usa Adrenaline Rush e o jogador corre em dobro', () => {
  const { calls, session } = setup();
  session.activate(ORC);
  assert.equal(calls.statuses.at(-1), 'R · Adrenaline Rush 2/2');
  session.triggerRush();
  session.update(0.1);
  assert.equal(calls.multipliers.at(-1), 2);
  assert.match(calls.statuses.at(-1), /ativa/);
});

test('o status só é reenviado ao HUD quando o texto muda', () => {
  const { calls, session } = setup();
  session.activate(ORC);
  session.update(0.1);
  session.update(0.1);
  assert.equal(calls.statuses.length, 1);
});

test('toggleSheet e closeSheet delegam ao HUD', () => {
  const { calls, session } = setup();
  session.toggleSheet();
  session.closeSheet();
  assert.equal(calls.toggled, true);
  assert.equal(calls.closed, true);
});

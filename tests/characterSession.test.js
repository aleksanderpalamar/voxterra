import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterSession } from '../src/game/characterSession.js';
import { Species } from '../src/character/species.js';
import { RestKind } from '../src/survival/rest.js';
import { Medium } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

const ORC = { ...RANGER, species: Species.ORC, lineage: null, skillChoice: null };

function setup({ saved = null, atCamp = false, savedInventory = null, loadFactor = 1 } = {}) {
  const calls = { statuses: [], settings: [], multipliers: [], vitals: [], eyes: [], bodies: [] };
  const hud = {
    setCharacter: (character) => { calls.character = character; },
    setAbilityStatus: (text) => calls.statuses.push(text),
    setVitals: (view) => calls.vitals.push(view),
    setStashHint: (text) => { calls.stashHint = text; },
    toggleSheet: () => { calls.toggled = true; },
    closeSheet: () => { calls.closed = true; },
  };
  const player = {
    position: { x: 0, y: 40, z: 0 },
    grounded: true,
    currentMedium: () => Medium.AIR,
    headMedium: () => Medium.AIR,
    setSettings: (settings) => calls.settings.push(settings),
    setBody: (body) => { calls.eyes.push(body.eyeHeight); calls.bodies.push(body); },
    setSpeedMultiplier: (value) => calls.multipliers.push(value),
  };
  const inventory = {
    activate: (character, state) => { calls.inventory = { character, state }; },
    speedFactor: () => loadFactor,
    dropAll: (position) => { calls.dropped = position; },
    update: (dt) => { calls.inventoryDt = dt; },
    nearestStash: () => calls.stash ?? null,
  };
  const session = new CharacterSession({
    hud, player, inventory, roll: () => 3, respawn: async () => {}, isAtCamp: () => atCamp, savedSurvival: saved, savedInventory,
  });
  return { calls, session };
}

test('activate mostra o personagem, aplica o movimento e a vida dele', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  assert.equal(calls.character, RANGER);
  assert.equal(calls.settings.length, 1);
  assert.ok(calls.settings[0].walkSpeed > 4.6);
  assert.deepEqual(calls.statuses, [null]);
  assert.equal(calls.vitals.at(-1).label, 'PV 12/12');
});

test('activate repetido com o mesmo personagem não reaplica nada', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  session.activate(RANGER);
  assert.equal(calls.settings.length, 1);
});

test('a vida salva é restaurada ao ativar o personagem', () => {
  const saved = { hitPoints: 5, temporaryHitPoints: 0, hitDiceSpent: 1, exhaustion: 1, relentlessUsed: false, suffocationExhaustion: 0, lastDeath: { x: 1, y: 2, z: 3 } };
  const { calls, session } = setup({ saved });
  session.activate(RANGER);
  assert.equal(calls.vitals.at(-1).label, 'PV 5/12');
  assert.deepEqual(session.survivalSnapshot(), { ...saved });
});

test('sem Adrenaline Rush, a tecla de arrancada não faz nada', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  session.triggerRush();
  session.update(0.1, { moving: false });
  assert.deepEqual(calls.multipliers, [1]);
});

test('Orc usa Adrenaline Rush: corre em dobro e ganha PV temporários', () => {
  const { calls, session } = setup();
  session.activate(ORC);
  assert.equal(calls.statuses.at(-1), 'R · Adrenaline Rush 2/2');
  session.triggerRush();
  session.update(0.1, { moving: false });
  assert.equal(calls.multipliers.at(-1), 2);
  assert.match(calls.statuses.at(-1), /ativa/);
  assert.equal(calls.vitals.at(-1).label, 'PV 12/12 (+2)');
});

test('descansar recarrega a Adrenaline Rush', () => {
  const { calls, session } = setup();
  session.activate(ORC);
  session.triggerRush();
  for (let t = 0; t < 7; t += 0.5) session.update(0.5, { moving: false });
  session.triggerRush();
  for (let t = 0; t < 7; t += 0.5) session.update(0.5, { moving: false });
  assert.match(calls.statuses.at(-1), /0\/2/);
  assert.equal(session.startRest(RestKind.SHORT), true);
  for (let t = 0; t < 30; t += 0.5) session.update(0.5, { moving: false });
  assert.equal(calls.statuses.at(-1), 'R · Adrenaline Rush 2/2');
});

test('o HUD só recebe atualizações quando o texto muda', () => {
  const { calls, session } = setup();
  session.activate(ORC);
  session.update(0.1, { moving: false });
  session.update(0.1, { moving: false });
  assert.equal(calls.statuses.length, 1);
  assert.equal(calls.vitals.length, 1);
});

test('canAct é verdadeiro sem personagem e enquanto consciente', () => {
  const { session } = setup();
  assert.equal(session.canAct(), true);
  session.activate(RANGER);
  assert.equal(session.canAct(), true);
});

test('toggleSheet e closeSheet delegam ao HUD', () => {
  const { calls, session } = setup();
  session.toggleSheet();
  session.closeSheet();
  assert.equal(calls.toggled, true);
  assert.equal(calls.closed, true);
});

test('descanso longo fora do acampamento é recusado com aviso; perto da fogueira começa', () => {
  const away = setup();
  away.session.activate(RANGER);
  assert.equal(away.session.startRest(RestKind.LONG), false);
  assert.deepEqual(away.calls.vitals.at(-1).notes, ['O descanso longo exige um acampamento: fique perto de uma fogueira ou da sua cama']);
  const camp = setup({ atCamp: true });
  camp.session.activate(RANGER);
  assert.equal(camp.session.startRest(RestKind.LONG), true);
});

test('activate entrega o personagem e o inventário salvo à sessão de inventário', () => {
  const savedInventory = { inventory: { hasBag: false, slots: [] }, hotbar: [] };
  const { calls, session } = setup({ savedInventory });
  session.activate(RANGER);
  assert.deepEqual(calls.inventory, { character: RANGER, state: savedInventory });
});

test('sobrecarga do inventário entra no multiplicador de velocidade', () => {
  const { calls, session } = setup({ loadFactor: 0.25 });
  session.activate(RANGER);
  session.update(0.1, { moving: false });
  assert.equal(calls.multipliers.at(-1), 0.25);
});

test('ao morrer, os pertences caem no local; a sessão atualiza os itens soltos', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  session.update(0.1, { moving: false });
  assert.equal(calls.inventoryDt, 0.1);
  session.survival.vitals.gainExhaustion(6);
  session.update(0.1, { moving: false });
  assert.deepEqual(calls.dropped, { x: 0, y: 40, z: 0 });
});

test('a dica dos pertences vai para o HUD', () => {
  const { calls, session } = setup();
  session.activate(RANGER);
  calls.stash = { distance: 12, position: { x: 3, y: 40, z: 9 } };
  session.update(0.1, { moving: false });
  assert.equal(calls.stashHint, 'Pertences: 12 blocos · X 3, Z 9');
});

test('salvar e recarregar debaixo d’água mantém a Exaustão como sufocamento', () => {
  const { session } = setup();
  session.activate(RANGER);
  session.survival.breath.update(187, true);
  session.survival.vitals.gainExhaustion(1);
  const saved = session.survivalSnapshot();
  assert.equal(saved.suffocationExhaustion, 1);
  const reloaded = setup({ saved });
  reloaded.session.activate(RANGER);
  reloaded.session.update(0.1, { moving: false });
  assert.equal(reloaded.session.survival.vitals.exhaustion, 0);
});

test('a altura dos olhos em primeira pessoa acompanha o porte da espécie', () => {
  const heights = {};
  for (const [species, lineage, size] of [['human', null, 'medium'], ['halfling', null, 'small'], ['dwarf', null, 'medium'], ['tiefling', 'infernal', 'small']]) {
    const { session, calls } = setup();
    session.activate({ ...RANGER, species, lineage, size, skillChoice: null, spellAbility: lineage === null ? null : 'charisma' });
    heights[species] = calls.eyes.at(-1);
  }
  assert.ok(Math.abs(heights.human - 1.62) < 1e-9);
  assert.ok(heights.halfling < 1, 'o halfling enxerga quase na altura de um bloco');
  assert.ok(heights.dwarf < heights.human && heights.dwarf > heights.halfling);
  assert.ok(heights.tiefling < 1.1);
});

test('ao ativar uma ficha salva, o jogador recebe o corpo inteiro da espécie e do tamanho', async () => {
  const { parseCharacter } = await import('../src/character/characterRecord.js');
  const { size: _size, ...legacy } = { ...RANGER, species: 'human', lineage: null, skillChoice: 'stealth', featChoice: 'alert', appearance: { skinTone: 'fair', hairColor: 'black' } };
  const { session, calls } = setup();
  const restored = parseCharacter(legacy);
  assert.equal(restored.size, 'medium');
  session.activate(restored);
  assert.equal(calls.bodies[0].height, 1.8, 'fichas antigas sem tamanho continuam Médias');
  const gnome = setup();
  gnome.session.activate({ ...RANGER, species: 'gnome', lineage: 'rock-gnome', size: 'small', skillChoice: null, spellAbility: 'intelligence' });
  assert.ok(gnome.calls.bodies[0].height < 1 && gnome.calls.bodies[0].width < 0.6);
});

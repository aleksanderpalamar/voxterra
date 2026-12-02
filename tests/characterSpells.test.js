import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter } from '../src/character/character.js';
import { createDraft, withCantripToggled, withClass } from '../src/character/characterDraft.js';
import { parseCharacter } from '../src/character/characterRecord.js';
import { CharacterClass } from '../src/character/classes.js';
import { Spell } from '../src/magic/spells.js';
import { RANGER } from './characterFixtures.js';

test('o rascunho começa com os truques recomendados da classe e troca ao mudar de classe', () => {
  assert.deepEqual(createDraft().cantrips, [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.SHOCKING_GRASP]);
  assert.deepEqual(withClass(createDraft(), CharacterClass.DRUID).cantrips, [Spell.PRODUCE_FLAME, Spell.STARRY_WISP]);
  assert.deepEqual(withClass(createDraft(), CharacterClass.FIGHTER).cantrips, []);
});

test('marcar e desmarcar troca um truque; a ficha só fecha com a quantidade certa', () => {
  const draft = { ...createDraft(), name: 'Elminster' };
  const fewer = withCantripToggled(draft, Spell.SHOCKING_GRASP);
  assert.deepEqual(fewer.cantrips, [Spell.FIRE_BOLT, Spell.RAY_OF_FROST]);
  assert.equal(createCharacter(fewer).ok, false);
  const swapped = withCantripToggled(fewer, Spell.ACID_SPLASH);
  assert.deepEqual(createCharacter(swapped).character.cantrips, [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.ACID_SPLASH]);
});

test('fichas salvas antes das magias recebem os truques recomendados', () => {
  const { cantrips: _ignored, ...old } = { ...RANGER, characterClass: CharacterClass.WIZARD, subclass: 'evoker' };
  assert.deepEqual(parseCharacter(old).cantrips, [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.SHOCKING_GRASP]);
  assert.equal(parseCharacter({ ...old, cantrips: [Spell.STARRY_WISP] }), null);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceOf, defaultAppearance } from '../src/appearance/appearance.js';
import { GearStance, avatarBlueprint, holdsGearInRightHand } from '../src/appearance/avatarBlueprint.js';
import { JOINT_PIVOTS, Joint, Surface } from '../src/appearance/avatarSkeleton.js';
import { CharacterClass } from '../src/character/classes.js';
import { ElfLineage, Species } from '../src/character/species.js';

const SUBCLASS = Object.freeze({
  [CharacterClass.WIZARD]: 'evoker',
  [CharacterClass.DRUID]: 'circle-of-the-land',
  [CharacterClass.RANGER]: 'hunter',
  [CharacterClass.FIGHTER]: 'champion',
});

function blueprintOf(species, lineage, characterClass) {
  const appearance = defaultAppearance(species, lineage);
  return avatarBlueprint(appearanceOf({ species, lineage, characterClass, subclass: SUBCLASS[characterClass], appearance }));
}

function partsById(blueprint) {
  return new Map(blueprint.parts.map((part) => [part.id, part]));
}

test('todo personagem tem cabeça, tronco, braços e pernas nas articulações certas', () => {
  const parts = partsById(blueprintOf(Species.HUMAN, null, CharacterClass.FIGHTER));
  const expected = { head: Joint.HEAD, torso: Joint.BODY, 'left-arm': Joint.LEFT_ARM, 'right-arm': Joint.RIGHT_ARM, 'left-leg': Joint.LEFT_LEG, 'right-leg': Joint.RIGHT_LEG };
  for (const [id, joint] of Object.entries(expected)) assert.equal(parts.get(id)?.joint, joint, id);
  assert.equal(parts.get('head').surface, Surface.HEAD);
});

test('o corpo base tem a altura do hitbox do jogador', () => {
  const parts = partsById(blueprintOf(Species.HUMAN, null, CharacterClass.FIGHTER));
  const head = parts.get('head');
  const top = JOINT_PIVOTS[Joint.HEAD][1] + head.position[1] + head.size[1] / 2;
  assert.ok(Math.abs(top - 1.8) < 1e-9, `topo em ${top}`);
  const leg = parts.get('left-leg');
  assert.ok(Math.abs(JOINT_PIVOTS[Joint.LEFT_LEG][1] + leg.position[1] - leg.size[1] / 2) < 1e-9);
});

test('elfo patrulheiro tem orelhas, capuz com capa, arco na mão esquerda e aljava nas costas', () => {
  const parts = partsById(blueprintOf(Species.ELF, ElfLineage.WOOD_ELF, CharacterClass.RANGER));
  assert.equal(parts.get('left-ear').joint, Joint.HEAD);
  assert.ok(parts.has('hood-top') && parts.has('cloak'));
  assert.equal(parts.get('bow-grip').joint, Joint.LEFT_ARM);
  assert.equal(parts.get('quiver').joint, Joint.BODY);
  assert.ok(parts.get('quiver').position[2] > 0, 'a aljava fica nas costas');
  const earOutside = Math.abs(parts.get('right-ear').position[0]) - parts.get('right-ear').size[0] / 2;
  const hoodOutside = Math.abs(parts.get('hood-right').position[0]) + parts.get('hood-right').size[0] / 2;
  assert.ok(earOutside >= hoodOutside - 0.02, 'as orelhas atravessam o capuz');
});

test('cada classe e espécie trazem as suas peças', () => {
  const wizard = partsById(blueprintOf(Species.HUMAN, null, CharacterClass.WIZARD));
  const druid = partsById(blueprintOf(Species.ORC, null, CharacterClass.DRUID));
  const fighter = partsById(blueprintOf(Species.DWARF, null, CharacterClass.FIGHTER));
  assert.ok(wizard.has('hat-tip') && wizard.has('staff-orb'));
  assert.equal(wizard.get('staff-orb').surface, Surface.GLOW);
  assert.ok(druid.has('crown-front') && druid.has('staff-leaves') && druid.has('left-tusk'));
  assert.ok(fighter.has('beard') && fighter.has('sword-blade') && fighter.has('shield'));
  assert.equal(fighter.get('sword-blade').joint, Joint.RIGHT_ARM);
  assert.ok(fighter.get('shield').position[0] < 0, 'o escudo fica do lado de fora do braço esquerdo');
  assert.equal(wizard.has('beard') || wizard.has('left-ear') || wizard.has('left-tusk'), false);
});

test('o porte da espécie vira a escala do modelo e as peças têm ids únicos e tamanhos positivos', () => {
  const dwarf = blueprintOf(Species.DWARF, null, CharacterClass.FIGHTER);
  assert.deepEqual(dwarf.scale, [1.15, 0.84, 1.15]);
  for (const characterClass of Object.values(CharacterClass)) {
    const { parts } = blueprintOf(Species.ELF, ElfLineage.DROW, characterClass);
    assert.equal(new Set(parts.map(({ id }) => id)).size, parts.length, characterClass);
    assert.ok(parts.every(({ size }) => size.every((value) => value > 0)), characterClass);
    assert.ok(parts.every(({ surface }) => Object.values(Surface).includes(surface)), characterClass);
  }
});

function stowedBlueprintOf(species, lineage, characterClass) {
  const appearance = defaultAppearance(species, lineage);
  const look = appearanceOf({ species, lineage, characterClass, subclass: SUBCLASS[characterClass], appearance });
  return avatarBlueprint(look, GearStance.STOWED);
}

test('com um item na mão, cajado e espada vão para as costas e o resto fica onde está', () => {
  for (const characterClass of [CharacterClass.WIZARD, CharacterClass.DRUID, CharacterClass.FIGHTER]) {
    const inHand = blueprintOf(Species.HUMAN, null, characterClass);
    const stowed = stowedBlueprintOf(Species.HUMAN, null, characterClass);
    assert.equal(holdsGearInRightHand(inHand), true, characterClass);
    assert.equal(holdsGearInRightHand(stowed), false, characterClass);
    assert.equal(stowed.parts.length, inHand.parts.length, characterClass);
    const moved = stowed.parts.filter(({ id }) => id.startsWith('staff') || id.startsWith('sword'));
    assert.ok(moved.length > 0 && moved.every(({ joint, position }) => joint === Joint.BODY && position[2] > 0.12), characterClass);
  }
  const fighter = partsById(stowedBlueprintOf(Species.HUMAN, null, CharacterClass.FIGHTER));
  assert.equal(fighter.get('shield').joint, Joint.LEFT_ARM);
  const ranger = stowedBlueprintOf(Species.ELF, ElfLineage.WOOD_ELF, CharacterClass.RANGER);
  assert.equal(holdsGearInRightHand(ranger), false);
  assert.equal(partsById(ranger).get('bow-grip').joint, Joint.LEFT_ARM);
});

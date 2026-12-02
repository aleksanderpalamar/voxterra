import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceOf, defaultAppearance } from '../src/appearance/appearance.js';
import { avatarBlueprint, rightHandParts } from '../src/appearance/avatarBlueprint.js';
import { Gear } from '../src/appearance/classOutfits.js';
import { JOINT_PIVOTS, Joint, Surface } from '../src/appearance/avatarSkeleton.js';
import { CharacterClass } from '../src/character/classes.js';
import { ElfLineage, Species } from '../src/character/species.js';

const SUBCLASS = Object.freeze({
  [CharacterClass.WIZARD]: 'evoker',
  [CharacterClass.DRUID]: 'circle-of-the-land',
  [CharacterClass.RANGER]: 'hunter',
  [CharacterClass.FIGHTER]: 'champion',
});

const WEAPON = Object.freeze({
  [CharacterClass.WIZARD]: Gear.STAFF,
  [CharacterClass.DRUID]: Gear.GNARLED_STAFF,
  [CharacterClass.RANGER]: Gear.BOW,
  [CharacterClass.FIGHTER]: Gear.SWORD,
});

function lookOf(species, lineage, characterClass) {
  const appearance = defaultAppearance(species, lineage);
  return appearanceOf({ species, lineage, characterClass, subclass: SUBCLASS[characterClass], appearance });
}

function blueprintOf(species, lineage, characterClass) {
  return avatarBlueprint(lookOf(species, lineage, characterClass), { held: WEAPON[characterClass], stowed: [] });
}

function stowedBlueprintOf(species, lineage, characterClass) {
  return avatarBlueprint(lookOf(species, lineage, characterClass), { held: null, stowed: [WEAPON[characterClass]] });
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

test('elfo patrulheiro tem orelhas, capuz com capa, arco na mão direita e aljava nas costas', () => {
  const parts = partsById(blueprintOf(Species.ELF, ElfLineage.WOOD_ELF, CharacterClass.RANGER));
  assert.equal(parts.get('left-ear').joint, Joint.HEAD);
  assert.ok(parts.has('hood-top') && parts.has('cloak'));
  assert.equal(parts.get('bow-grip').joint, Joint.RIGHT_ARM);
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

test('com outro item na mão, a arma vai para as costas e o resto fica onde está', () => {
  for (const characterClass of Object.values(CharacterClass)) {
    const inHand = blueprintOf(Species.HUMAN, null, characterClass);
    const stowed = stowedBlueprintOf(Species.HUMAN, null, characterClass);
    assert.ok(rightHandParts(inHand).length > 1, characterClass);
    assert.equal(rightHandParts(stowed).length, 1, characterClass);
    assert.equal(stowed.parts.length, inHand.parts.length, characterClass);
    const moved = stowed.parts.filter(({ id }) => /^(staff|sword|bow)/.test(id));
    assert.ok(moved.length > 0 && moved.every(({ joint, position }) => joint === Joint.BODY && position[2] > 0.12), characterClass);
  }
  const fighter = partsById(stowedBlueprintOf(Species.HUMAN, null, CharacterClass.FIGHTER));
  assert.equal(fighter.get('shield').joint, Joint.LEFT_ARM);
});

test('sem a arma no inventário, o modelo não mostra arma nenhuma', () => {
  const look = lookOf(Species.HUMAN, null, CharacterClass.FIGHTER);
  const ids = avatarBlueprint(look).parts.map(({ id }) => id);
  assert.equal(ids.some((id) => id.startsWith('sword')), false);
  assert.ok(ids.includes('shield'));
});

test('o Battleaxe tem cabo e duas lâminas na mão direita e vai para as costas quando guardado', () => {
  const look = lookOf(Species.DWARF, null, CharacterClass.FIGHTER);
  const held = partsById(avatarBlueprint(look, { held: Gear.BATTLEAXE, stowed: [] }));
  for (const id of ['axe-handle', 'axe-head', 'axe-blade-upper', 'axe-blade-lower']) assert.equal(held.get(id).joint, Joint.RIGHT_ARM, id);
  assert.ok(held.get('axe-blade-upper').position[1] > held.get('axe-blade-lower').position[1], 'lâminas dos dois lados');
  const stowed = avatarBlueprint(look, { held: null, stowed: [Gear.BATTLEAXE] }).parts.filter(({ id }) => id.startsWith('axe'));
  assert.equal(stowed.length, 4);
  assert.ok(stowed.every(({ joint, position }) => joint === Joint.BODY && position[2] > 0.12));
});

test('as espécies novas ganham seus traços e o porte pequeno vira escala menor', async () => {
  const { DraconicAncestry, FiendishLegacy, GnomeLineage } = await import('../src/character/species.js');
  const cases = [
    [Species.DRAGONBORN, DraconicAncestry.GOLD, ['snout', 'left-horn']],
    [Species.TIEFLING, FiendishLegacy.ABYSSAL, ['left-horn-tip', 'tail']],
    [Species.GNOME, GnomeLineage.ROCK, ['nose', 'left-ear']],
    [Species.HALFLING, null, []],
  ];
  for (const [species, lineage, ids] of cases) {
    const appearance = defaultAppearance(species, lineage);
    const blueprint = avatarBlueprint(appearanceOf({ species, lineage, characterClass: CharacterClass.FIGHTER, subclass: 'champion', appearance, size: 'medium' }));
    const parts = partsById(blueprint);
    ids.forEach((id) => assert.ok(parts.has(id), `${species}: ${id}`));
    assert.equal(new Set(blueprint.parts.map(({ id }) => id)).size, blueprint.parts.length, species);
  }
  const look = (size) => appearanceOf({ species: Species.TIEFLING, lineage: FiendishLegacy.INFERNAL, characterClass: CharacterClass.WIZARD, subclass: 'evoker', appearance: defaultAppearance(Species.TIEFLING, FiendishLegacy.INFERNAL), size });
  assert.ok(look('small').build.height < 0.55 && look('medium').build.height === 1);
  const halfling = appearanceOf({ species: Species.HALFLING, lineage: null, characterClass: CharacterClass.FIGHTER, subclass: 'champion', appearance: defaultAppearance(Species.HALFLING, null), size: 'small' });
  assert.ok(Math.abs(halfling.build.height * 1.8 - 0.884) < 0.001, 'o Halfling mede 2,9 pés');
});

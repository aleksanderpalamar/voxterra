import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Feature, Gear, Headwear, appearanceOf, appearanceProblem, defaultAppearance } from '../src/appearance/appearance.js';
import { paletteFor } from '../src/appearance/palettes.js';
import { CharacterClass } from '../src/character/classes.js';
import { ElfLineage, Species } from '../src/character/species.js';
import { RANGER } from './characterFixtures.js';

const ORIGINS = [
  [Species.HUMAN, null],
  [Species.ELF, ElfLineage.DROW],
  [Species.ELF, ElfLineage.HIGH_ELF],
  [Species.ELF, ElfLineage.WOOD_ELF],
  [Species.DWARF, null],
  [Species.ORC, null],
];

test('cada espécie e linhagem tem paletas de pele e cabelo com ids únicos', () => {
  for (const [species, lineage] of ORIGINS) {
    const palette = paletteFor(species, lineage);
    assert.ok(palette.skin.length >= 3, `${species}/${lineage}`);
    assert.ok(palette.hair.length >= 3, `${species}/${lineage}`);
    for (const options of [palette.skin, palette.hair]) {
      assert.equal(new Set(options.map(({ id }) => id)).size, options.length);
      assert.ok(options.every(({ name, color }) => name.length > 0 && Number.isInteger(color)));
    }
  }
  assert.equal(paletteFor('goblin', null), null);
  assert.equal(paletteFor(Species.ELF, null), null);
});

test('drow e alto elfo têm tons de pele diferentes', () => {
  const drow = paletteFor(Species.ELF, ElfLineage.DROW).skin.map(({ color }) => color);
  const high = paletteFor(Species.ELF, ElfLineage.HIGH_ELF).skin.map(({ color }) => color);
  assert.equal(drow.some((color) => high.includes(color)), false);
});

test('a aparência padrão usa a primeira opção de cada paleta e é válida', () => {
  for (const [species, lineage] of ORIGINS) {
    const appearance = defaultAppearance(species, lineage);
    const palette = paletteFor(species, lineage);
    assert.deepEqual(appearance, { skinTone: palette.skin[0].id, hairColor: palette.hair[0].id });
    assert.equal(appearanceProblem({ species, lineage, appearance }), null);
  }
});

test('recusa tons que não pertencem à paleta da espécie', () => {
  const orc = defaultAppearance(Species.ORC, null);
  const human = { species: Species.HUMAN, lineage: null };
  assert.match(appearanceProblem({ ...human, appearance: { ...defaultAppearance(Species.HUMAN, null), skinTone: orc.skinTone } }), /pele/i);
  assert.match(appearanceProblem({ ...human, appearance: { ...defaultAppearance(Species.HUMAN, null), hairColor: 'azul' } }), /cabelo/i);
  assert.match(appearanceProblem({ ...human, appearance: null }), /aparência/i);
});

test('elfo patrulheiro: orelhas pontudas, capuz, arco e aljava', () => {
  const look = appearanceOf({ ...RANGER, appearance: defaultAppearance(RANGER.species, RANGER.lineage) });
  assert.deepEqual(look.features, [Feature.POINTED_EARS]);
  assert.equal(look.headwear, Headwear.HOOD);
  assert.deepEqual(look.gear, [Gear.BOW, Gear.QUIVER]);
  const palette = paletteFor(RANGER.species, RANGER.lineage);
  assert.equal(look.skin, palette.skin[0].color);
  assert.equal(look.hair, palette.hair[0].color);
});

test('cada classe veste a sua roupa e cada espécie o seu porte', () => {
  const lookOf = (species, lineage, characterClass, subclass) =>
    appearanceOf({ species, lineage, characterClass, subclass, appearance: defaultAppearance(species, lineage) });
  const wizard = lookOf(Species.HUMAN, null, CharacterClass.WIZARD, 'evoker');
  const druid = lookOf(Species.HUMAN, null, CharacterClass.DRUID, 'circle-of-the-land');
  const fighter = lookOf(Species.DWARF, null, CharacterClass.FIGHTER, 'champion');
  const orc = lookOf(Species.ORC, null, CharacterClass.FIGHTER, 'champion');
  assert.equal(wizard.headwear, Headwear.POINTED_HAT);
  assert.deepEqual(wizard.gear, [Gear.STAFF]);
  assert.equal(druid.headwear, Headwear.LEAF_CROWN);
  assert.deepEqual(fighter.gear, [Gear.SWORD, Gear.SHIELD]);
  assert.deepEqual(fighter.features, [Feature.BEARD]);
  assert.deepEqual(orc.features, [Feature.TUSKS]);
  assert.ok(fighter.build.height < wizard.build.height && fighter.build.width > wizard.build.width);
  assert.notEqual(wizard.outfit.primary, druid.outfit.primary);
});

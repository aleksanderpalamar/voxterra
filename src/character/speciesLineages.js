import { DamageType } from '../combat/damageTypes.js';
import { Spell } from '../magic/spells.js';

export const ElfLineage = Object.freeze({
  DROW: 'drow',
  HIGH_ELF: 'high-elf',
  WOOD_ELF: 'wood-elf',
});

export const DraconicAncestry = Object.freeze({
  BLACK: 'black',
  BLUE: 'blue',
  BRASS: 'brass',
  BRONZE: 'bronze',
  COPPER: 'copper',
  GOLD: 'gold',
  GREEN: 'green',
  RED: 'red',
  SILVER: 'silver',
  WHITE: 'white',
});

export const GnomeLineage = Object.freeze({
  FOREST: 'forest-gnome',
  ROCK: 'rock-gnome',
});

export const FiendishLegacy = Object.freeze({
  ABYSSAL: 'abyssal',
  CHTHONIC: 'chthonic',
  INFERNAL: 'infernal',
});

export const UtilitySpell = Object.freeze({
  MINOR_ILLUSION: 'Minor Illusion',
  SPEAK_WITH_ANIMALS: 'Speak with Animals',
  MENDING: 'Mending',
  PRESTIDIGITATION: 'Prestidigitation',
  THAUMATURGY: 'Thaumaturgy',
});

export const ELF_LINEAGES = Object.freeze({
  [ElfLineage.DROW]: Object.freeze({ id: ElfLineage.DROW, name: 'Drow', darkvision: 120 }),
  [ElfLineage.HIGH_ELF]: Object.freeze({ id: ElfLineage.HIGH_ELF, name: 'High Elf' }),
  [ElfLineage.WOOD_ELF]: Object.freeze({ id: ElfLineage.WOOD_ELF, name: 'Wood Elf', speed: 35 }),
});

function ancestry(id, name, damageType) {
  return Object.freeze({ id, name: `${name} Dragon`, damageType, resistances: Object.freeze([damageType]) });
}

export const DRACONIC_ANCESTRIES = Object.freeze({
  [DraconicAncestry.BLACK]: ancestry(DraconicAncestry.BLACK, 'Black', DamageType.ACID),
  [DraconicAncestry.BLUE]: ancestry(DraconicAncestry.BLUE, 'Blue', DamageType.LIGHTNING),
  [DraconicAncestry.BRASS]: ancestry(DraconicAncestry.BRASS, 'Brass', DamageType.FIRE),
  [DraconicAncestry.BRONZE]: ancestry(DraconicAncestry.BRONZE, 'Bronze', DamageType.LIGHTNING),
  [DraconicAncestry.COPPER]: ancestry(DraconicAncestry.COPPER, 'Copper', DamageType.ACID),
  [DraconicAncestry.GOLD]: ancestry(DraconicAncestry.GOLD, 'Gold', DamageType.FIRE),
  [DraconicAncestry.GREEN]: ancestry(DraconicAncestry.GREEN, 'Green', DamageType.POISON),
  [DraconicAncestry.RED]: ancestry(DraconicAncestry.RED, 'Red', DamageType.FIRE),
  [DraconicAncestry.SILVER]: ancestry(DraconicAncestry.SILVER, 'Silver', DamageType.COLD),
  [DraconicAncestry.WHITE]: ancestry(DraconicAncestry.WHITE, 'White', DamageType.COLD),
});

export const GNOME_LINEAGES = Object.freeze({
  [GnomeLineage.FOREST]: Object.freeze({
    id: GnomeLineage.FOREST,
    name: 'Forest Gnome',
    utilitySpells: Object.freeze([UtilitySpell.MINOR_ILLUSION, UtilitySpell.SPEAK_WITH_ANIMALS]),
  }),
  [GnomeLineage.ROCK]: Object.freeze({
    id: GnomeLineage.ROCK,
    name: 'Rock Gnome',
    utilitySpells: Object.freeze([UtilitySpell.MENDING, UtilitySpell.PRESTIDIGITATION]),
  }),
});

function legacy(id, name, damageType, cantrip) {
  return Object.freeze({ id, name, resistances: Object.freeze([damageType]), cantrips: Object.freeze([cantrip]) });
}

export const FIENDISH_LEGACIES = Object.freeze({
  [FiendishLegacy.ABYSSAL]: legacy(FiendishLegacy.ABYSSAL, 'Abyssal', DamageType.POISON, Spell.POISON_SPRAY),
  [FiendishLegacy.CHTHONIC]: legacy(FiendishLegacy.CHTHONIC, 'Chthonic', DamageType.NECROTIC, Spell.CHILL_TOUCH),
  [FiendishLegacy.INFERNAL]: legacy(FiendishLegacy.INFERNAL, 'Infernal', DamageType.FIRE, Spell.FIRE_BOLT),
});

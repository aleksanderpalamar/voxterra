import { Ability } from '../character/abilities.js';
import { DamageType } from '../combat/damageTypes.js';
import { OnSave, Resolution, SPELLS } from '../magic/spells.js';

export const DAMAGE_NAMES = Object.freeze({
  [DamageType.ACID]: 'ácido',
  [DamageType.BLUDGEONING]: 'contundente',
  [DamageType.COLD]: 'frio',
  [DamageType.FIRE]: 'fogo',
  [DamageType.FORCE]: 'energia',
  [DamageType.LIGHTNING]: 'elétrico',
  [DamageType.NECROTIC]: 'necrótico',
  [DamageType.PIERCING]: 'perfurante',
  [DamageType.POISON]: 'veneno',
  [DamageType.RADIANT]: 'radiante',
  [DamageType.SLASHING]: 'cortante',
  [DamageType.THUNDER]: 'trovão',
});

const SAVE_NAMES = Object.freeze({
  [Ability.STRENGTH]: 'Força',
  [Ability.DEXTERITY]: 'Destreza',
  [Ability.CONSTITUTION]: 'Constituição',
});

function diceText({ count, sides, bonus = 0 }) {
  return bonus === 0 ? `${count}d${sides}` : `${count}d${sides}+${bonus}`;
}

function damageText(spell) {
  return `${diceText(spell.damage)} ${DAMAGE_NAMES[spell.damageType]}`;
}

function saveText(spell) {
  const onSave = spell.onSave === OnSave.HALF_DAMAGE ? 'metade no sucesso' : 'nada no sucesso';
  return `teste de ${SAVE_NAMES[spell.save]} · ${damageText(spell)}, ${onSave}`;
}

const SUMMARIES = Object.freeze({
  [Resolution.RANGED_ATTACK]: (spell) => `Ataque mágico à distância · ${spell.rangeFeet} pés · ${damageText(spell)}`,
  [Resolution.MELEE_ATTACK]: (spell) => `Ataque mágico corpo a corpo · toque · ${damageText(spell)}`,
  [Resolution.SAVE_SPHERE]: (spell) => `Esfera de ${spell.areaFeet} pés a até ${spell.rangeFeet} pés · ${saveText(spell)}`,
  [Resolution.SAVE_CUBE]: (spell) => `Cubo de ${spell.areaFeet} pés a partir de você · ${saveText(spell)}`,
  [Resolution.SAVE_CONE]: (spell) => `Cone de ${spell.areaFeet} pés · ${saveText(spell)}`,
  [Resolution.DARTS]: (spell) => `${spell.darts} dardos que sempre acertam · ${spell.rangeFeet} pés · ${damageText(spell)} cada`,
  [Resolution.HEALING]: (spell) => `Cura ${diceText(spell.healing)} + modificador de conjuração`,
  [Resolution.MARK]: (spell) => `Ação bônus, concentração · marca um alvo a até ${spell.rangeFeet} pés · +${damageText(spell)} por acerto`,
  [Resolution.ENSNARE]: () => 'Ação bônus, concentração · o próximo acerto com arma prende o alvo (teste de Força)',
});

export function spellLevelLabel(spell) {
  return spell.level === 0 ? 'truque' : `nível ${spell.level}`;
}

export function spellSummary(spellId) {
  const spell = SPELLS[spellId];
  return SUMMARIES[spell.resolution](spell);
}

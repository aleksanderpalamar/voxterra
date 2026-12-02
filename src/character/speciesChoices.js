import { BACKGROUNDS } from './backgrounds.js';
import { ORIGIN_FEATS, OriginFeat } from './feats.js';
import { SKILLS } from './skills.js';
import { SPECIES } from './species.js';

export function allowedSkills(speciesId, backgroundId) {
  const granted = BACKGROUNDS[backgroundId]?.skills ?? [];
  return (SPECIES[speciesId]?.skillChoices ?? []).filter((skill) => !granted.includes(skill));
}

export function allowedFeats(speciesId, backgroundId) {
  const granted = BACKGROUNDS[backgroundId]?.feat;
  return (SPECIES[speciesId]?.featChoices ?? []).filter((feat) => feat !== granted);
}

export function allowedSizes(speciesId) {
  return SPECIES[speciesId]?.sizes ?? [];
}

export function allowedSpellAbilities(speciesId) {
  return SPECIES[speciesId]?.spellAbilityChoices ?? [];
}

function keepOrDefault(current, allowed, preferred = null) {
  if (allowed.includes(current)) return current;
  if (allowed.includes(preferred)) return preferred;
  return allowed[0] ?? null;
}

export function defaultSpeciesChoices(speciesId, backgroundId, current = {}) {
  return {
    skillChoice: keepOrDefault(current.skillChoice, allowedSkills(speciesId, backgroundId)),
    featChoice: keepOrDefault(current.featChoice, allowedFeats(speciesId, backgroundId), OriginFeat.SKILLED),
    size: keepOrDefault(current.size, allowedSizes(speciesId)),
    spellAbility: keepOrDefault(current.spellAbility, allowedSpellAbilities(speciesId)),
  };
}

function choiceProblem(value, allowed, { missing, invalid, unexpected }) {
  if (allowed.length === 0) return value === null ? null : unexpected;
  if (value === null || value === undefined) return missing;
  return allowed.includes(value) ? null : invalid;
}

export function speciesChoiceProblem({ species, background, skillChoice, featChoice, size, spellAbility }) {
  const skillProblem = choiceProblem(skillChoice, allowedSkills(species, background), {
    missing: 'Escolha a perícia concedida pela espécie.',
    invalid: `A perícia ${SKILLS[skillChoice]?.name ?? skillChoice} não está disponível para esta espécie e antecedente.`,
    unexpected: 'Esta espécie não concede escolha de perícia.',
  });
  if (skillProblem !== null) return skillProblem;
  const featProblem = choiceProblem(featChoice, allowedFeats(species, background), {
    missing: 'Escolha o talento de origem concedido pela espécie.',
    invalid: `O talento ${ORIGIN_FEATS[featChoice]?.name ?? featChoice} não está disponível (o antecedente já concede ou não existe).`,
    unexpected: 'Esta espécie não concede talento de origem.',
  });
  if (featProblem !== null) return featProblem;
  const sizeProblem = choiceProblem(size, allowedSizes(species), {
    missing: 'Escolha o tamanho do personagem.',
    invalid: 'Tamanho inválido para esta espécie.',
    unexpected: 'Tamanho inválido para esta espécie.',
  });
  if (sizeProblem !== null) return sizeProblem;
  return choiceProblem(spellAbility, allowedSpellAbilities(species), {
    missing: 'Escolha o atributo de conjuração da espécie.',
    invalid: 'Atributo de conjuração inválido para esta espécie.',
    unexpected: 'Esta espécie não conjura magias próprias.',
  });
}

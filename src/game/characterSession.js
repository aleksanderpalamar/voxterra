import { Ability, abilityModifier } from '../character/abilities.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { SPECIES, SpeciesFeature } from '../character/species.js';
import { formatRushStatus } from '../hud/abilityStatus.js';
import { describeVitals } from '../hud/vitalsDisplay.js';
import { AdrenalineRush } from '../player/adrenalineRush.js';
import { movementSettingsFor } from '../player/characterMovement.js';
import { BreathTracker, breathCapacity } from '../survival/breath.js';
import { Vitals } from '../survival/vitals.js';
import { SurvivalSession } from './survivalSession.js';

function hasFeature(character, feature) {
  return SPECIES[character.species].features.includes(feature);
}

export class CharacterSession {
  constructor({ hud, player, roll, respawn, isAtCamp, savedSurvival = null }) {
    this.hud = hud;
    this.player = player;
    this.roll = roll;
    this.respawn = respawn;
    this.isAtCamp = isAtCamp;
    this.savedSurvival = savedSurvival;
    this.character = null;
    this.stats = null;
    this.rush = null;
    this.survival = null;
    this.published = { rush: undefined, vitals: undefined };
  }

  activate(character) {
    if (character === null || character === this.character) return;
    this.character = character;
    this.stats = deriveStats(character);
    this.rush = hasFeature(character, SpeciesFeature.ADRENALINE_RUSH) ? new AdrenalineRush({ uses: this.stats.proficiencyBonus }) : null;
    this.survival = this.createSurvival(character);
    this.hud.setCharacter(character);
    this.player.setSettings(movementSettingsFor(character));
    this.publish();
  }

  createSurvival(character) {
    const constitutionModifier = abilityModifier(character.abilityScores[Ability.CONSTITUTION]);
    const vitals = new Vitals({
      maxHitPoints: this.stats.hitPoints,
      hitDie: CLASSES[character.characterClass].hitDie,
      hitDice: character.level,
      constitutionModifier,
      relentlessEndurance: hasFeature(character, SpeciesFeature.RELENTLESS_ENDURANCE),
      roll: this.roll,
    });
    const survival = new SurvivalSession({
      vitals,
      breath: new BreathTracker({ capacity: breathCapacity(constitutionModifier) }),
      player: this.player,
      roll: this.roll,
      respawn: this.respawn,
      isAtCamp: this.isAtCamp,
      onRest: () => this.rush?.restore(),
    });
    if (this.savedSurvival !== null) {
      vitals.restore(this.savedSurvival);
      survival.lastDeath = this.savedSurvival.lastDeath ?? null;
      this.savedSurvival = null;
    }
    return survival;
  }

  canAct() {
    return this.survival?.canAct() ?? true;
  }

  triggerRush() {
    if (this.rush === null || !this.canAct() || !this.rush.activate()) return;
    this.survival.vitals.grantTemporary(this.stats.proficiencyBonus);
    this.publish();
  }

  startRest(kind) {
    if (this.survival === null) return false;
    const started = this.survival.startRest(kind);
    this.publish();
    return started;
  }

  update(dt, { moving }) {
    if (this.survival === null) return;
    this.rush?.update(dt);
    this.survival.update(dt, { moving });
    const rushFactor = this.rush?.speedMultiplier ?? 1;
    this.player.setSpeedMultiplier(rushFactor * this.survival.speedFactor(this.stats.speed));
    this.publish();
  }

  publish() {
    const rush = this.rush === null ? null : formatRushStatus(this.rush.status());
    if (rush !== this.published.rush) {
      this.published.rush = rush;
      this.hud.setAbilityStatus(rush);
    }
    const vitals = describeVitals(this.survival.status());
    const key = JSON.stringify(vitals);
    if (key === this.published.vitals) return;
    this.published.vitals = key;
    this.hud.setVitals(vitals);
  }

  survivalSnapshot() {
    if (this.survival === null) return this.savedSurvival;
    const { maxHitPoints: _max, ...vitals } = this.survival.vitals.snapshot();
    return { ...vitals, lastDeath: this.survival.lastDeath };
  }

  toggleSheet() {
    this.hud.toggleSheet();
  }

  closeSheet() {
    this.hud.closeSheet();
  }
}

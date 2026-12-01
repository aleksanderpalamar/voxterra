import { deriveStats } from '../character/characterStats.js';
import { SPECIES, SpeciesFeature } from '../character/species.js';
import { formatRushStatus } from '../hud/abilityStatus.js';
import { AdrenalineRush } from '../player/adrenalineRush.js';
import { movementSettingsFor } from '../player/characterMovement.js';

function createRush(character) {
  if (!SPECIES[character.species].features.includes(SpeciesFeature.ADRENALINE_RUSH)) return null;
  return new AdrenalineRush({ uses: deriveStats(character).proficiencyBonus });
}

export class CharacterSession {
  constructor({ hud, player }) {
    this.hud = hud;
    this.player = player;
    this.character = null;
    this.rush = null;
    this.statusText = undefined;
  }

  activate(character) {
    if (character === null || character === this.character) return;
    this.character = character;
    this.rush = createRush(character);
    this.hud.setCharacter(character);
    this.player.setSettings(movementSettingsFor(character));
    this.publishStatus();
  }

  triggerRush() {
    if (this.rush === null) return;
    this.rush.activate();
    this.publishStatus();
  }

  update(dt) {
    if (this.rush === null) {
      this.player.setSpeedMultiplier(1);
      return;
    }
    this.rush.update(dt);
    this.player.setSpeedMultiplier(this.rush.speedMultiplier);
    this.publishStatus();
  }

  publishStatus() {
    const text = this.rush === null ? null : formatRushStatus(this.rush.status());
    if (text === this.statusText) return;
    this.statusText = text;
    this.hud.setAbilityStatus(text);
  }

  toggleSheet() {
    this.hud.toggleSheet();
  }

  closeSheet() {
    this.hud.closeSheet();
  }
}

import { describeCharacterBadge, describeCharacterSheet } from './characterSheet.js';

export class CharacterHud {
  constructor({ badge, sheet, vitals }) {
    this.badge = badge;
    this.sheet = sheet;
    this.vitals = vitals;
    this.character = null;
    this.sheetVisible = false;
    this.sheet.setVisible(false);
  }

  setCharacter(character) {
    if (character === null || character === this.character) return;
    this.character = character;
    this.badge.render(describeCharacterBadge(character));
    this.sheet.render(describeCharacterSheet(character));
  }

  setAbilityStatus(text) {
    this.badge.renderAbility(text);
  }

  setStashHint(text) {
    this.badge.renderStash(text);
  }

  setVitals(view) {
    this.vitals.render(view);
  }

  toggleSheet() {
    if (this.character === null) return;
    this.setSheetVisible(!this.sheetVisible);
  }

  closeSheet() {
    this.setSheetVisible(false);
  }

  setSheetVisible(visible) {
    this.sheetVisible = visible;
    this.sheet.setVisible(visible);
  }
}

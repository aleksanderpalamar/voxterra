export class CharacterGate {
  constructor({ character, creator, menu, autosave }) {
    this.character = character;
    this.creator = creator;
    this.menu = menu;
    this.autosave = autosave;
  }

  enter(enterWorld) {
    if (this.character !== null) {
      enterWorld();
      return;
    }
    this.menu.hide();
    this.creator.open({
      onComplete: (character) => this.adopt(character, enterWorld),
      onCancel: () => this.menu.show(),
    });
  }

  adopt(character, enterWorld) {
    this.character = character;
    this.autosave.setCharacter(character);
    this.autosave.saveNow();
    enterWorld();
  }
}

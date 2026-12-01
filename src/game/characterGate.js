export class CharacterGate {
  constructor({ character, creator, startScreen, autosave }) {
    this.character = character;
    this.creator = creator;
    this.startScreen = startScreen;
    this.autosave = autosave;
  }

  enter(enterWorld) {
    if (this.character !== null) {
      enterWorld();
      return;
    }
    this.startScreen.hide();
    this.creator.open({
      onComplete: (character) => this.adopt(character, enterWorld),
      onCancel: () => this.startScreen.show(),
    });
  }

  adopt(character, enterWorld) {
    this.character = character;
    this.autosave.setCharacter(character);
    this.autosave.saveNow();
    enterWorld();
  }
}

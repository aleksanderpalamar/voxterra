export class CharacterBadgeView {
  constructor({ root, name, detail, ability }) {
    this.root = root;
    this.name = name;
    this.detail = detail;
    this.ability = ability;
  }

  render({ name, detail }) {
    this.name.textContent = name;
    this.detail.textContent = detail;
    this.root.hidden = false;
  }

  renderAbility(text) {
    this.ability.textContent = text ?? '';
    this.ability.hidden = text === null;
  }
}

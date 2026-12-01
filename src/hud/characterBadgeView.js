export class CharacterBadgeView {
  constructor({ root, name, detail }) {
    this.root = root;
    this.name = name;
    this.detail = detail;
  }

  render({ name, detail }) {
    this.name.textContent = name;
    this.detail.textContent = detail;
    this.root.hidden = false;
  }
}

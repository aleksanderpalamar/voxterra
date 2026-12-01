export class StatsPanel {
  constructor({ element, preference }) {
    this.element = element;
    this.preference = preference;
    this.setVisible(preference.load());
  }

  toggle() {
    this.setVisible(!this.visible);
    this.preference.save(this.visible);
  }

  setVisible(visible) {
    this.visible = visible;
    this.element.hidden = !visible;
  }
}

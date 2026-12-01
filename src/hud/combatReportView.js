const VISIBLE_MS = 2200;
const TONE_ATTRIBUTE = 'data-tone';

export class CombatReportView {
  constructor({ element, window }) {
    this.element = element;
    this.window = window;
    this.timer = null;
  }

  show({ text, tone }) {
    this.element.textContent = text;
    this.element.setAttribute(TONE_ATTRIBUTE, tone);
    this.element.hidden = false;
    if (this.timer !== null) this.window.clearTimeout(this.timer);
    this.timer = this.window.setTimeout(() => {
      this.element.hidden = true;
      this.timer = null;
    }, VISIBLE_MS);
  }
}

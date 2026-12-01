const VISIBLE_MS = 2500;

export class NoticeView {
  constructor({ element, window }) {
    this.element = element;
    this.window = window;
    this.timer = null;
  }

  show(text) {
    this.element.textContent = text;
    this.element.hidden = false;
    if (this.timer !== null) this.window.clearTimeout(this.timer);
    this.timer = this.window.setTimeout(() => {
      this.element.hidden = true;
      this.timer = null;
    }, VISIBLE_MS);
  }
}

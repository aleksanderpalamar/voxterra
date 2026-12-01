import { element } from '../ui/elements.js';

const PERCENT = 100;

function percent(fraction) {
  return `${Math.max(0, Math.min(1, fraction)) * PERCENT}%`;
}

export class VitalsView {
  constructor({ document, health, temporary, label, notes, overlay, overlayTitle, overlayDetail }) {
    this.document = document;
    this.health = health;
    this.temporary = temporary;
    this.label = label;
    this.notes = notes;
    this.overlay = overlay;
    this.overlayTitle = overlayTitle;
    this.overlayDetail = overlayDetail;
  }

  render({ bar, label, notes, overlay }) {
    this.health.style.width = percent(bar.health);
    this.temporary.style.width = percent(bar.temporary);
    this.label.textContent = label;
    this.notes.replaceChildren(...notes.map((text) => element(this.document, 'div', { text })));
    this.overlay.hidden = overlay === null;
    this.overlayTitle.textContent = overlay?.title ?? '';
    this.overlayDetail.textContent = overlay?.detail ?? '';
  }
}

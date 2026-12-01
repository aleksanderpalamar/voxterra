import { DropAmount } from '../inventory/droppedItems.js';

const DRAG_THRESHOLD = 6;

function isOutside(rect, { clientX, clientY }) {
  return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom;
}

export class SlotDrag {
  constructor({ document, panel, onDrop }) {
    this.document = document;
    this.panel = panel;
    this.onDrop = onDrop;
    this.pending = null;
    this.ghost = null;
    this.suppressClick = false;
    document.addEventListener('pointermove', (event) => this.move(event));
    document.addEventListener('pointerup', (event) => this.release(event));
  }

  begin(event, index, icon) {
    if (event.button !== 0) return;
    this.suppressClick = false;
    this.pending = { index, icon, startX: event.clientX, startY: event.clientY };
  }

  consumeClick() {
    const suppressed = this.suppressClick;
    this.suppressClick = false;
    return suppressed;
  }

  move(event) {
    if (this.pending === null) return;
    if (this.ghost === null) {
      const distance = Math.hypot(event.clientX - this.pending.startX, event.clientY - this.pending.startY);
      if (distance < DRAG_THRESHOLD) return;
      this.ghost = this.createGhost(this.pending.icon);
      this.document.body.append(this.ghost);
    }
    this.ghost.style.left = `${event.clientX}px`;
    this.ghost.style.top = `${event.clientY}px`;
    this.ghost.classList.toggle('outside', isOutside(this.panel.getBoundingClientRect(), event));
  }

  createGhost(icon) {
    const ghost = this.document.createElement('canvas');
    ghost.width = icon.width;
    ghost.height = icon.height;
    ghost.getContext('2d').drawImage(icon, 0, 0);
    ghost.className = 'inventory-drag-ghost';
    return ghost;
  }

  release(event) {
    if (this.pending === null) return;
    const { index } = this.pending;
    const dragged = this.ghost !== null;
    this.ghost?.remove();
    this.ghost = null;
    this.pending = null;
    if (!dragged) return;
    this.suppressClick = true;
    if (!isOutside(this.panel.getBoundingClientRect(), event)) return;
    this.onDrop(index, event.shiftKey ? DropAmount.ONE : DropAmount.ALL);
  }
}

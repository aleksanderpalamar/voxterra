const BLOCKED_DEFAULT_KEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'F2', 'F3']);
const TEXT_FIELD_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isTextField(target) {
  return Boolean(target?.isContentEditable) || TEXT_FIELD_TAGS.has(target?.tagName);
}

export class Keyboard {
  constructor(target) {
    this.pressed = new Set();
    this.listeners = [];
    this.capturedKeys = new Set();
    target.addEventListener('keydown', (event) => this.handleKeyDown(event));
    target.addEventListener('keyup', (event) => this.pressed.delete(event.code));
    target.addEventListener('blur', () => this.clear());
  }

  handleKeyDown(event) {
    if (isTextField(event.target)) return;
    if (this.blocksDefault(event.code)) event.preventDefault();
    this.pressed.add(event.code);
    if (event.repeat) return;
    this.listeners.forEach((listener) => listener(event.code));
  }

  blocksDefault(code) {
    return BLOCKED_DEFAULT_KEYS.has(code) || this.capturedKeys.has(code);
  }

  setCapturedKeys(codes) {
    this.capturedKeys = new Set(codes);
  }

  isPressed(code) {
    return this.pressed.has(code);
  }

  onKeyPressed(listener) {
    this.listeners.push(listener);
  }

  clear() {
    this.pressed.clear();
  }
}

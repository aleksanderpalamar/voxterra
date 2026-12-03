import { blockName } from '../world/blockTypes.js';

export class TargetInfo {
  constructor(label, blockAt, signAt = () => null) {
    this.label = label;
    this.blockAt = blockAt;
    this.signAt = signAt;
    this.shown = null;
    this.label.hide();
  }

  update(target) {
    if (target === null) {
      this.hide();
      return;
    }
    const blockType = this.blockAt(target.position);
    this.show(blockType, this.signAt(target.position) ?? blockName(blockType));
  }

  show(blockType, name) {
    const shown = `${blockType}:${name}`;
    if (shown === this.shown) return;
    this.shown = shown;
    this.label.show(blockType, name);
  }

  hide() {
    if (this.shown === null) return;
    this.shown = null;
    this.label.hide();
  }
}

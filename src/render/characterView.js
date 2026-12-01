import { CameraMode } from '../camera/cameraPlacement.js';
import { GearStance, avatarBlueprint, holdsGearInRightHand, rightHandParts } from '../appearance/avatarBlueprint.js';
import { Grip, WalkCycle } from '../animation/walkCycle.js';
import { FirstPersonArm } from './firstPersonArm.js';
import { PlayerAvatar } from './playerAvatar.js';

function horizontalDistance(from, to) {
  return Math.hypot(to.x - from.x, to.z - from.z);
}

export class CharacterView {
  constructor({ scene, overlayRig, createHeldItem }) {
    this.avatar = new PlayerAvatar(scene);
    this.arm = new FirstPersonArm(overlayRig);
    this.createHeldItem = createHeldItem;
    this.walkCycle = new WalkCycle();
    this.look = null;
    this.item = null;
    this.holdsGear = false;
    this.grip = Grip.EMPTY;
    this.lastPosition = null;
  }

  dress(look) {
    this.look = look;
    this.rebuild();
  }

  hold(item) {
    if (item === this.item) return;
    const stanceChanges = (item === null) !== (this.item === null);
    this.item = item;
    if (stanceChanges) this.rebuild();
    this.avatar.setHeldItem(this.createHeldItem(item));
    this.arm.setHeldItem(this.createHeldItem(item));
    this.refreshGrip();
  }

  rebuild() {
    if (this.look === null) return;
    const blueprint = avatarBlueprint(this.look, this.item === null ? GearStance.IN_HAND : GearStance.STOWED);
    this.avatar.build(blueprint);
    this.arm.build(rightHandParts(blueprint));
    this.holdsGear = holdsGearInRightHand(blueprint);
    this.refreshGrip();
  }

  refreshGrip() {
    this.grip = this.item !== null || this.holdsGear ? Grip.HOLDING : Grip.EMPTY;
  }

  update(dt, player, mode) {
    const position = { ...player.position };
    this.walkCycle.advance(dt, this.lastPosition === null ? 0 : horizontalDistance(this.lastPosition, position));
    this.lastPosition = position;
    const pose = this.walkCycle.pose(this.grip);
    const dressed = this.look !== null;
    this.avatar.update(player, dressed && mode !== CameraMode.FIRST_PERSON, pose);
    this.arm.update(dressed && mode === CameraMode.FIRST_PERSON, pose);
  }
}

import { CameraMode } from '../camera/cameraPlacement.js';
import { avatarBlueprint, rightHandParts } from '../appearance/avatarBlueprint.js';
import { NO_EQUIPMENT, equippedGear, sameEquipment } from '../appearance/weaponGear.js';
import { ActionSwing } from '../animation/actionSwing.js';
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
    this.actionSwing = new ActionSwing();
    this.look = null;
    this.equipment = NO_EQUIPMENT;
    this.icon = null;
    this.grip = Grip.EMPTY;
    this.lastPosition = null;
  }

  dress(look) {
    this.look = look;
    this.rebuild();
  }

  equip({ held, carried }) {
    const equipment = equippedGear({ held, carried });
    this.grip = held === null ? Grip.EMPTY : Grip.HOLDING;
    if (!sameEquipment(equipment, this.equipment)) {
      this.equipment = equipment;
      this.rebuild();
    }
    this.showIcon(equipment.held === null ? held : null);
  }

  showIcon(item) {
    if (item === this.icon) return;
    this.icon = item;
    this.avatar.setHeldItem(this.createHeldItem(item));
    this.arm.setHeldItem(this.createHeldItem(item));
  }

  rebuild() {
    if (this.look === null) return;
    const blueprint = avatarBlueprint(this.look, this.equipment);
    this.avatar.build(blueprint);
    this.arm.build(rightHandParts(blueprint));
  }

  swing(style) {
    this.actionSwing.start(style);
  }

  muzzle(mode) {
    return mode === CameraMode.FIRST_PERSON ? this.arm.muzzle() : this.avatar.muzzle();
  }

  update(dt, player, mode) {
    const position = { ...player.position };
    this.walkCycle.advance(dt, this.lastPosition === null ? 0 : horizontalDistance(this.lastPosition, position));
    this.lastPosition = position;
    this.actionSwing.advance(dt);
    const offsets = this.actionSwing.offsets();
    const walkPose = this.walkCycle.pose(this.grip);
    const pose = { ...walkPose, rightArm: walkPose.rightArm + offsets.armPitch };
    const dressed = this.look !== null;
    this.avatar.update(player, dressed && mode !== CameraMode.FIRST_PERSON, pose);
    this.arm.update(dressed && mode === CameraMode.FIRST_PERSON, pose, offsets);
  }
}

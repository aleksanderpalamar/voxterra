import { residentLook } from '../appearance/professionOutfits.js';
import { avatarBlueprint } from '../appearance/avatarBlueprint.js';
import { Grip, WalkCycle } from '../animation/walkCycle.js';
import { STILL_POSE, residentFigure } from './residentFigure.js';
import { PlayerAvatar } from './playerAvatar.js';

const LOOK_AHEAD_PITCH = 0;

function horizontalDistance(from, to) {
  return Math.hypot(to.x - from.x, to.z - from.z);
}

export class ResidentsView {
  constructor(scene) {
    this.scene = scene;
    this.figures = new Map();
  }

  add(agent) {
    const avatar = new PlayerAvatar(this.scene);
    avatar.build(avatarBlueprint(residentLook(agent.npc)));
    this.figures.set(agent.id, { avatar, walk: new WalkCycle(), last: { ...agent.position } });
  }

  remove(agent) {
    const figure = this.figures.get(agent.id);
    if (figure === undefined) return;
    figure.avatar.dispose();
    this.figures.delete(agent.id);
  }

  visibleAvatars() {
    return [...this.figures.values()].map(({ avatar }) => avatar).filter((avatar) => avatar.body.visible);
  }

  update(dt, agents) {
    agents.forEach((agent) => {
      const figure = this.figures.get(agent.id);
      if (figure === undefined) return;
      const { visible, lying } = residentFigure(agent);
      figure.walk.advance(dt, lying ? 0 : horizontalDistance(figure.last, agent.position));
      figure.last = { ...agent.position };
      const pose = lying ? STILL_POSE : figure.walk.pose(Grip.EMPTY);
      const pose3d = { position: agent.position, yaw: agent.yaw, pitch: LOOK_AHEAD_PITCH, lying };
      figure.avatar.update(pose3d, visible, pose);
    });
  }
}

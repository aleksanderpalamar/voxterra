import { pickResident } from '../npc/residentPicker.js';
import { Presence } from '../npc/residentAgent.js';

export class ResidentsSession {
  constructor({ simulation, view, label }) {
    this.simulation = simulation;
    this.view = view;
    this.label = label;
    this.focused = null;
    simulation.onAgentAdded((agent) => view.add(agent));
    simulation.onAgentRemoved((agent) => view.remove(agent));
  }

  update(dt, { inWorld, playing, player, hour, blockTarget }) {
    if (inWorld) this.simulation.update(dt, player.position, hour);
    this.view.update(dt, this.simulation.active);
    this.focused = playing ? this.lookedAt(player, blockTarget) : null;
    this.label.update(this.focused);
  }

  visibleAgents() {
    return this.simulation.active.filter((agent) => agent.presence === Presence.VISIBLE);
  }

  lookedAtNow() {
    return this.focused;
  }

  lookedAt(player, blockTarget) {
    return pickResident(this.visibleAgents(), player.eyePosition(), player.lookDirection(), blockTarget?.distance ?? Infinity);
  }
}

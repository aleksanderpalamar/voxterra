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
    const agents = this.simulation.active;
    this.view.update(dt, agents);
    this.focused = playing ? this.lookedAt(agents, player, blockTarget) : null;
    this.label.update(this.focused);
  }

  lookedAtNow() {
    return this.focused;
  }

  lookedAt(agents, player, blockTarget) {
    const awake = agents.filter((agent) => agent.presence === Presence.VISIBLE);
    return pickResident(awake, player.eyePosition(), player.lookDirection(), blockTarget?.distance ?? Infinity);
  }
}

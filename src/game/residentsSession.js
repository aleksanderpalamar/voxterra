import { pickResident } from '../npc/residentPicker.js';

export class ResidentsSession {
  constructor({ simulation, view, label }) {
    this.simulation = simulation;
    this.view = view;
    this.label = label;
    simulation.onAgentAdded((agent) => view.add(agent));
    simulation.onAgentRemoved((agent) => view.remove(agent));
  }

  update(dt, { inWorld, playing, player, hour, blockTarget }) {
    if (inWorld) this.simulation.update(dt, player.position, hour);
    const agents = this.simulation.active;
    this.view.update(dt, agents);
    this.label.update(playing ? this.lookedAt(agents, player, blockTarget) : null);
  }

  lookedAt(agents, player, blockTarget) {
    return pickResident(agents, player.eyePosition(), player.lookDirection(), blockTarget?.distance ?? Infinity);
  }
}

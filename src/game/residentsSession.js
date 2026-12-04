import { pickResident } from '../npc/residentPicker.js';
import { Presence } from '../npc/residentAgent.js';
import { crowdPushes } from '../npc/crowding.js';
import { Trust } from '../social/localTrust.js';

const UNKNOWN_EVERYWHERE = () => Trust.UNKNOWN;

function presenceOf(player, species, trustIn) {
  return { position: player.position, body: player.dimensions, species, trustIn };
}

export class ResidentsSession {
  constructor({ simulation, view, label }) {
    this.simulation = simulation;
    this.view = view;
    this.label = label;
    this.focused = null;
    simulation.onAgentAdded((agent) => view.add(agent));
    simulation.onAgentRemoved((agent) => view.remove(agent));
  }

  update(dt, { inWorld, playing, player, hour, blockTarget, species = null, trustIn = UNKNOWN_EVERYWHERE }) {
    if (inWorld) this.advance(dt, presenceOf(player, species, trustIn), player, hour);
    this.view.update(dt, this.simulation.active);
    this.focused = playing ? this.lookedAt(player, blockTarget) : null;
    this.label.update(this.focused);
  }

  advance(dt, presence, player, hour) {
    const [push] = crowdPushes([presence], this.visibleAgents());
    player.shove(push);
    this.simulation.update(dt, player.position, hour, [presence]);
  }

  relocate(hour) {
    this.simulation.relocate(hour);
  }

  visibleAgents() {
    return this.simulation.active.filter((agent) => agent.presence === Presence.VISIBLE);
  }

  visibleAvatars() {
    return this.view.visibleAvatars();
  }

  lookedAtNow() {
    return this.focused;
  }

  lookedAt(player, blockTarget) {
    return pickResident(this.visibleAgents(), player.eyePosition(), player.lookDirection(), blockTarget?.distance ?? Infinity);
  }
}

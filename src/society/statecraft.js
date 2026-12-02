import { DiplomaticEvent } from '../social/factionRelations.js';
import { DiplomaticState } from '../social/diplomacy.js';
import { InfluenceApproach, InfluenceOutcome } from '../social/influence.js';
import { SocialRequest } from '../social/requests.js';
import { regionOf } from './regions.js';

const PEACEFUL = new Set([DiplomaticState.ALLIANCE, DiplomaticState.FRIENDSHIP]);
const ESTRANGED = new Set([DiplomaticState.HOSTILITY, DiplomaticState.WAR]);

export const Intervention = Object.freeze({
  MEDIATION: Object.freeze({ request: SocialRequest.MEDIATION, approach: InfluenceApproach.PERSUADE, event: DiplomaticEvent.PLAYER_MEDIATION }),
  INTRIGUE: Object.freeze({ request: SocialRequest.INTRIGUE, approach: InfluenceApproach.DECEIVE, event: DiplomaticEvent.PLAYER_PROVOCATION }),
});

export class Statecraft {
  constructor({ diplomacy, seed, atlas, social }) {
    this.diplomacy = diplomacy;
    this.seed = seed;
    this.atlas = atlas;
    this.social = social;
  }

  update(position, day) {
    const { regionX, regionZ } = regionOf(position.x, position.z);
    this.diplomacy.introduce(this.atlas, regionX, regionZ);
    this.diplomacy.catchUp({ seed: this.seed, atlas: this.atlas }, day);
  }

  counterparts(factionId) {
    return this.diplomacy.pairs()
      .filter((pair) => pair.includes(factionId))
      .map((pair) => pair.find((id) => id !== factionId))
      .map((id) => ({ faction: this.atlas.factionById(id), relation: this.diplomacy.relations.between(factionId, id) }))
      .filter(({ faction }) => faction !== null)
      .sort((a, b) => a.relation.score - b.relation.score || a.faction.id.localeCompare(b.faction.id));
  }

  mediationTarget(factionId) {
    return this.counterparts(factionId).find(({ relation }) => !PEACEFUL.has(relation.state)) ?? null;
  }

  intrigueTarget(factionId) {
    return this.counterparts(factionId).reverse().find(({ relation }) => !ESTRANGED.has(relation.state)) ?? null;
  }

  targetFor(intervention, factionId) {
    return intervention === Intervention.MEDIATION ? this.mediationTarget(factionId) : this.intrigueTarget(factionId);
  }

  intervene(intervention, leader, stats, now, day) {
    const factionId = leader.affiliation.factionId;
    const target = this.targetFor(intervention, factionId);
    if (target === null) return null;
    const result = this.social.request(leader, stats, intervention.request, intervention.approach, now);
    const change = result.outcome === InfluenceOutcome.COMPLIED
      ? this.diplomacy.intervene(factionId, target.faction.id, intervention.event, day)
      : null;
    return Object.freeze({ result, target: target.faction, change });
  }
}

import { CULTURES } from '../society/cultures.js';
import { neighbourRegions, regionOf } from '../society/regions.js';
import { ReputationScope, attitudeOf } from '../social/reputation.js';
import { compassOf } from '../hud/debugOverlay.js';
import { ATTITUDE_TEXT } from './conversationTexts.js';
import { KIND_TEXT, STATE_TEXT, chronicleText } from './diplomacyTexts.js';

export const CHRONICLE_SHOWN = 10;

function knownFactions(atlas, position) {
  const { regionX, regionZ } = regionOf(position.x, position.z);
  return [{ regionX, regionZ }, ...neighbourRegions(regionX, regionZ)]
    .flatMap((region) => atlas.region(region.regionX, region.regionZ).factions);
}

function describeFaction(atlas, ledger, subject, position, faction) {
  const seat = atlas.settlement(faction.territory.seat);
  const dx = seat.position.x - position.x;
  const dz = seat.position.z - position.z;
  const standing = ledger.score(subject, ReputationScope.FACTION, faction.id);
  return Object.freeze({
    id: faction.id,
    name: faction.name,
    detail: `${KIND_TEXT[faction.kind]} · ${CULTURES[faction.culture].name} · sede ${seat.name}, ${Math.round(Math.hypot(dx, dz))} m ${compassOf(dx, dz)}`,
    distance: Math.hypot(dx, dz),
    standing,
    attitude: ATTITUDE_TEXT[attitudeOf(standing)],
  });
}

function describeRelations(diplomacy, known, nameOf) {
  return diplomacy.pairs()
    .filter(([first, second]) => known.has(first) && known.has(second))
    .map(([first, second]) => {
      const relation = diplomacy.relations.between(first, second);
      return Object.freeze({ pair: `${nameOf(first)} ↔ ${nameOf(second)}`, state: STATE_TEXT[relation.state], stateKey: relation.state, score: relation.score });
    })
    .sort((a, b) => a.score - b.score || a.pair.localeCompare(b.pair));
}

export function describeFactions({ atlas, diplomacy, ledger, subject, position }) {
  const factions = knownFactions(atlas, position)
    .map((faction) => describeFaction(atlas, ledger, subject, position, faction))
    .sort((a, b) => a.distance - b.distance);
  const known = new Set(factions.map(({ id }) => id));
  const nameOf = (id) => atlas.factionById(id)?.name ?? id;
  return Object.freeze({
    factions,
    relations: describeRelations(diplomacy, known, nameOf),
    chronicle: diplomacy.chronicle.slice(-CHRONICLE_SHOWN).reverse().map((entry) => chronicleText(entry, nameOf)),
  });
}

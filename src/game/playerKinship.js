import { Kinship, kinshipOf } from '../society/kinship.js';

export function playerKinship({ atlas, characterSession }) {
  return (npc) => {
    const settlement = atlas.settlement(npc.affiliation.settlementId);
    const species = characterSession.character?.species;
    if (settlement === null || species === undefined) return Kinship.FAMILIAR;
    return kinshipOf({ species: npc.species, culture: settlement.culture }, species);
  };
}

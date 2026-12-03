import { Favors } from './favors.js';
import { InfluenceLockouts } from './influenceLockouts.js';
import { ReputationLedger } from './reputationLedger.js';
import { ServiceUses } from '../trade/serviceUses.js';
import { Lodging } from '../trade/lodging.js';
import { WorldDiplomacy } from '../society/worldDiplomacy.js';
import { Thefts } from './thefts.js';

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

export class SocialMemory {
  constructor({ ledger = new ReputationLedger(), lockouts = new InfluenceLockouts(), favors = new Favors(), serviceUses = new ServiceUses(), lodging = new Lodging(), diplomacy = new WorldDiplomacy(), thefts = new Thefts() } = {}) {
    this.ledger = ledger;
    this.lockouts = lockouts;
    this.favors = favors;
    this.serviceUses = serviceUses;
    this.lodging = lodging;
    this.diplomacy = diplomacy;
    this.thefts = thefts;
  }

  prune(now, day) {
    this.lockouts.prune(now);
    this.favors.prune(now);
    this.serviceUses.prune(day);
  }

  toJSON() {
    return {
      reputation: this.ledger.toJSON(),
      lockouts: this.lockouts.toJSON(),
      favors: this.favors.toJSON(),
      serviceUses: this.serviceUses.toJSON(),
      lodging: this.lodging.toJSON(),
      diplomacy: this.diplomacy.toJSON(),
      thefts: this.thefts.toJSON(),
    };
  }

  static fromJSON(data) {
    if (!isRecord(data)) return new SocialMemory();
    return new SocialMemory({
      ledger: ReputationLedger.fromJSON(data.reputation),
      lockouts: InfluenceLockouts.fromJSON(data.lockouts),
      favors: Favors.fromJSON(data.favors),
      serviceUses: ServiceUses.fromJSON(data.serviceUses),
      lodging: Lodging.fromJSON(data.lodging),
      diplomacy: WorldDiplomacy.fromJSON(data.diplomacy),
      thefts: Thefts.fromJSON(data.thefts),
    });
  }
}

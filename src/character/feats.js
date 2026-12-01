export const OriginFeat = Object.freeze({
  ALERT: 'alert',
  MAGIC_INITIATE_CLERIC: 'magic-initiate-cleric',
  MAGIC_INITIATE_DRUID: 'magic-initiate-druid',
  MAGIC_INITIATE_WIZARD: 'magic-initiate-wizard',
  SAVAGE_ATTACKER: 'savage-attacker',
  SKILLED: 'skilled',
});

export const ORIGIN_FEATS = Object.freeze({
  [OriginFeat.ALERT]: { id: OriginFeat.ALERT, name: 'Alert' },
  [OriginFeat.MAGIC_INITIATE_CLERIC]: { id: OriginFeat.MAGIC_INITIATE_CLERIC, name: 'Magic Initiate (Cleric)' },
  [OriginFeat.MAGIC_INITIATE_DRUID]: { id: OriginFeat.MAGIC_INITIATE_DRUID, name: 'Magic Initiate (Druid)' },
  [OriginFeat.MAGIC_INITIATE_WIZARD]: { id: OriginFeat.MAGIC_INITIATE_WIZARD, name: 'Magic Initiate (Wizard)' },
  [OriginFeat.SAVAGE_ATTACKER]: { id: OriginFeat.SAVAGE_ATTACKER, name: 'Savage Attacker' },
  [OriginFeat.SKILLED]: { id: OriginFeat.SKILLED, name: 'Skilled' },
});

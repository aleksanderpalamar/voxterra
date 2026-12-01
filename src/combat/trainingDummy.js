export const TRAINING_DUMMY = Object.freeze({ armorClass: 12, hitPoints: 20, recoverySeconds: 60 });

export const DummyState = Object.freeze({
  STANDING: 'standing',
  DOWNED: 'downed',
});

function keyOf({ x, y, z }) {
  return `${x},${y},${z}`;
}

export class TrainingDummies {
  constructor(stats = TRAINING_DUMMY) {
    this.stats = stats;
    this.wounded = new Map();
  }

  status(position) {
    const entry = this.wounded.get(keyOf(position));
    const hitPoints = entry?.hitPoints ?? this.stats.hitPoints;
    return Object.freeze({
      hitPoints,
      maxHitPoints: this.stats.hitPoints,
      armorClass: this.stats.armorClass,
      state: hitPoints === 0 ? DummyState.DOWNED : DummyState.STANDING,
    });
  }

  hit(position, damage) {
    const key = keyOf(position);
    const current = this.wounded.get(key)?.hitPoints ?? this.stats.hitPoints;
    this.wounded.set(key, { hitPoints: Math.max(0, current - damage), idle: 0 });
    return this.status(position);
  }

  forget(position) {
    this.wounded.delete(keyOf(position));
  }

  update(dt) {
    for (const [key, entry] of this.wounded) {
      entry.idle += dt;
      if (entry.idle >= this.stats.recoverySeconds) this.wounded.delete(key);
    }
  }
}

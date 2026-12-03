import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SleepSession } from '../src/game/sleepSession.js';
import { BedAccess } from '../src/survival/sleep.js';
import { RestKind } from '../src/survival/rest.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { BlockType } from '../src/world/blockTypes.js';
import { SECONDS_PER_HOUR, WorldClock } from '../src/time/worldClock.js';

class FakeCharacter {
  constructor() {
    this.resting = null;
    this.rested = [];
    this.refuse = false;
  }

  startRest(kind) {
    if (this.refuse || this.resting !== null) return false;
    this.resting = kind;
    return true;
  }

  isResting() {
    return this.resting !== null;
  }

  onRested(listener) {
    this.rested.push(listener);
  }

  finish() {
    const kind = this.resting;
    this.resting = null;
    this.rested.forEach((listener) => listener(kind));
  }
}

function setup(access = BedAccess.OWN) {
  const character = new FakeCharacter();
  const clock = new WorldClock(22 * SECONDS_PER_HOUR);
  const notices = [];
  const woke = [];
  const world = { getBlock: (x) => (x === 1 ? BlockType.BED : BlockType.STONE) };
  const session = new SleepSession({
    characterSession: character, clock, world, accessAt: () => access, onNotice: (notice) => notices.push(notice), onWake: (hour) => woke.push(hour),
  });
  return { character, clock, notices, woke, session };
}

const bed = { position: { x: 1, y: 5, z: 0 } };
const stone = { position: { x: 2, y: 5, z: 0 } };

test('usar a própria cama começa o descanso longo; ao terminar, acorda às 6h e os moradores se reposicionam', () => {
  const { character, clock, woke, session } = setup();
  assert.equal(session.tryBed(bed), true);
  assert.equal(character.resting, RestKind.LONG);
  character.finish();
  assert.equal(clock.hour, 6);
  assert.equal(clock.day, 2);
  assert.deepEqual(woke, [6]);
});

test('mover-se interrompe o sono: o relógio não salta, nem num descanso longo posterior na fogueira', () => {
  const { character, clock, session } = setup();
  session.tryBed(bed);
  character.resting = null;
  session.update();
  character.startRest(RestKind.LONG);
  const before = clock.elapsed;
  character.finish();
  assert.equal(clock.elapsed, before);
});

test('a cama de um morador não pode ser usada e avisa', () => {
  const { character, notices, session } = setup(BedAccess.RESIDENT);
  assert.equal(session.tryBed(bed), true);
  assert.equal(character.resting, null);
  assert.deepEqual(notices, [InventoryNotice.BED_OWNED]);
});

test('com hospedagem paga dá para dormir na cama da hospedaria', () => {
  const { character, session } = setup(BedAccess.LODGED);
  session.tryBed(bed);
  assert.equal(character.resting, RestKind.LONG);
});

test('fora de uma cama, a interação segue para outra coisa', () => {
  const { session } = setup();
  assert.equal(session.tryBed(stone), false);
  assert.equal(session.tryBed(null), false);
});

test('se o descanso não puder começar (já descansando, inconsciente), o relógio não muda', () => {
  const { character, clock, session } = setup();
  character.refuse = true;
  session.tryBed(bed);
  const before = clock.elapsed;
  character.rested.forEach((listener) => listener(RestKind.LONG));
  assert.equal(clock.elapsed, before);
});

test('apertar E na cama de novo durante o sono não cancela o despertar às 6h', () => {
  const { character, clock, woke, session } = setup();
  session.tryBed(bed);
  assert.equal(session.tryBed(bed), true, 'a interação é consumida pela cama');
  assert.equal(character.resting, RestKind.LONG, 'o sono continua');
  character.finish();
  assert.equal(clock.hour, 6);
  assert.deepEqual(woke, [6]);
});

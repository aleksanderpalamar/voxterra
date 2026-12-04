import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GiveWay, YIELD_SECONDS, askToPass } from '../src/npc/giveWay.js';

const BODY = Object.freeze({ width: 0.6, height: 1.8 });
const resident = (id, x, walking = true) => ({ id, npc: {}, walking, body: BODY, position: { x, y: 0, z: 0 } });

test('frente a frente numa porta, só o de menor prioridade recua, afastando-se do outro', () => {
  const first = resident('a', 0);
  const second = resident('b', 0.7);
  assert.equal(new GiveWay().consider(first, [first, second]), false);
  const courtesy = new GiveWay();
  assert.equal(courtesy.consider(second, [first, second]), true);
  assert.deepEqual(courtesy.step(0.1), { x: 1, z: 0 });
});

test('o morador sempre dá passagem ao jogador e volta ao caminho depois de um tempo', () => {
  const walker = resident('a', 0);
  const player = { body: BODY, position: { x: 0, y: 0, z: 0.6 } };
  const courtesy = new GiveWay();
  assert.equal(courtesy.consider(walker, [player]), true);
  let steps = 0;
  while (courtesy.step(0.1) !== null) steps += 1;
  assert.ok(Math.abs(steps - YIELD_SECONDS / 0.1) <= 1);
});

test('ninguém por perto, ninguém a quem ceder', () => {
  const walker = resident('b', 0);
  assert.equal(new GiveWay().consider(walker, [resident('a', 5)]), false);
});

test('não adianta ceder a quem está parado no lugar; aí o morador segue tentando passar', () => {
  const walker = resident('b', 0);
  assert.equal(new GiveWay().consider(walker, [resident('a', 0.7, false)]), false);
});

test('quem está parado no caminho dá um passo para o lado quando alguém pede passagem', () => {
  const walker = resident('a', 0);
  const asked = [];
  const standing = { ...resident('b', 0.6, false), makeWay: (other) => asked.push(other) };
  const far = { ...resident('c', 4, false), makeWay: (other) => asked.push(other) };
  askToPass(walker, [walker, standing, far]);
  assert.deepEqual(asked, [walker]);
});

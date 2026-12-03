import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MouseButton } from '../src/input/mouseInput.js';
import { ActionResult } from '../src/game/combatSession.js';
import { PointerActions } from '../src/game/pointerActions.js';

const TARGET = Object.freeze({ position: { x: 1, y: 2, z: 3 } });
const VIEWER = Object.freeze({ id: 'viewer', lookDirection: () => ({ x: 0, y: 0, z: -1 }) });

function setup({ target = TARGET, used = ActionResult.NONE, holdsAnimal = false, holdsBed = false } = {}) {
  const calls = [];
  const actions = new PointerActions({
    inventory: { breakAt: (position) => calls.push(['break', position]), placeAt: (hit) => calls.push(['place', hit]) },
    combat: {
      useHeld: (viewer, aimed) => { calls.push(['use', viewer, aimed]); return used; },
      release: (position) => calls.push(['release', position]),
    },
    player: { bounds: () => ({}) },
    targeting: { current: target },
    viewer: VIEWER,
    animals: { releaseHeld: (hit) => holdsAnimal && calls.push(['release-animal', hit]) > 0 },
    beds: { placeHeld: (hit) => holdsBed && calls.push(['place-bed', hit]) > 0 },
  });
  return { actions, calls };
}

test('o clique esquerdo sempre quebra o bloco, inclusive o boneco', () => {
  const { actions, calls } = setup({ used: ActionResult.HANDLED });
  actions.press(MouseButton.PRIMARY);
  assert.deepEqual(calls, [['break', TARGET.position], ['release', TARGET.position]]);
});

test('o clique direito usa o item da mão (magia, flecha ou golpe), mesmo olhando para o céu', () => {
  const sky = setup({ target: null, used: ActionResult.HANDLED });
  sky.actions.press(MouseButton.SECONDARY);
  assert.deepEqual(sky.calls, [['use', VIEWER, null]]);
  const dummy = setup({ used: ActionResult.HANDLED });
  dummy.actions.press(MouseButton.SECONDARY);
  assert.deepEqual(dummy.calls, [['use', VIEWER, TARGET]]);
});

test('sem arma na mão, o clique direito coloca o bloco', () => {
  const { actions, calls } = setup();
  actions.press(MouseButton.SECONDARY);
  assert.deepEqual(calls, [['use', VIEWER, TARGET], ['place', TARGET]]);
});

test('com um animal na mão, o clique direito solta o animal em vez de colocar bloco', () => {
  const { actions, calls } = setup({ holdsAnimal: true });
  actions.press(MouseButton.SECONDARY);
  assert.deepEqual(calls, [['use', VIEWER, TARGET], ['release-animal', TARGET]]);
});

test('com uma cama na mão, o clique direito monta a cama de dois blocos', () => {
  const { actions, calls } = setup({ holdsBed: true });
  actions.press(MouseButton.SECONDARY);
  assert.deepEqual(calls, [['use', VIEWER, TARGET], ['place-bed', TARGET]]);
});

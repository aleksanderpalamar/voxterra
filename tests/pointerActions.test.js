import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MouseButton } from '../src/input/mouseInput.js';
import { ActionResult } from '../src/game/combatSession.js';
import { PointerActions } from '../src/game/pointerActions.js';

const TARGET = Object.freeze({ position: { x: 1, y: 2, z: 3 } });

function setup({ target = TARGET, strike = ActionResult.NONE, shoot = ActionResult.NONE } = {}) {
  const calls = [];
  const actions = new PointerActions({
    inventory: { breakAt: (position) => calls.push(['break', position]), placeAt: (hit) => calls.push(['place', hit]) },
    combat: { strike: () => strike, useHeld: () => { calls.push(['shoot']); return shoot; }, release: (position) => calls.push(['release', position]) },
    player: { bounds: () => ({}) },
    targeting: { current: target },
  });
  return { actions, calls };
}

test('o clique esquerdo quebra o bloco quando não há ataque', () => {
  const { actions, calls } = setup();
  actions.press(MouseButton.PRIMARY);
  assert.deepEqual(calls, [['break', TARGET.position], ['release', TARGET.position]]);
});

test('o clique esquerdo num boneco com arma ataca em vez de quebrar', () => {
  const { actions, calls } = setup({ strike: ActionResult.HANDLED });
  actions.press(MouseButton.PRIMARY);
  assert.deepEqual(calls, []);
});

test('o clique direito atira mesmo olhando para o céu; sem arco, coloca o bloco', () => {
  const sky = setup({ target: null, shoot: ActionResult.HANDLED });
  sky.actions.press(MouseButton.SECONDARY);
  assert.deepEqual(sky.calls, [['shoot']]);
  const block = setup();
  block.actions.press(MouseButton.SECONDARY);
  assert.deepEqual(block.calls, [['shoot'], ['place', TARGET]]);
});

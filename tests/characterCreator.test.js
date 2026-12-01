import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from '../src/core/random.js';
import { CREATOR_STEPS, CreatorStep } from '../src/character/creatorFlow.js';
import { CharacterCreator } from '../src/ui/characterCreator.js';

class FakeView {
  constructor() {
    this.visible = false;
    this.handlers = null;
  }

  bind(handlers) {
    this.handlers = handlers;
  }

  show() {
    this.visible = true;
  }

  hide() {
    this.visible = false;
  }

  render(state) {
    this.state = state;
  }
}

function open() {
  const view = new FakeView();
  const creator = new CharacterCreator({ view, random: createRandom(1) });
  const results = { completed: [], cancelled: 0 };
  creator.open({ onComplete: (character) => results.completed.push(character), onCancel: () => { results.cancelled += 1; } });
  return { view, creator, results };
}

function advanceTo(view, step) {
  while (view.state.step !== step) view.handlers.next();
}

test('open mostra a primeira etapa com um rascunho válido', () => {
  const { view } = open();
  assert.equal(view.visible, true);
  assert.equal(view.state.step, CreatorStep.SPECIES);
  assert.equal(view.state.problem, null);
  assert.equal(view.state.index, 0);
  assert.equal(view.state.total, CREATOR_STEPS.length);
});

test('next não avança enquanto a etapa tem problema', () => {
  const { view } = open();
  advanceTo(view, CreatorStep.NAME);
  view.handlers.next();
  assert.equal(view.state.step, CreatorStep.NAME);
  assert.match(view.state.problem, /nome/i);
});

test('change aplica a alteração e volta a renderizar', () => {
  const { view } = open();
  view.handlers.change((draft) => ({ ...draft, name: 'Tordek' }));
  assert.equal(view.state.draft.name, 'Tordek');
});

test('back volta uma etapa e cancel na primeira etapa encerra o criador', () => {
  const { view, results } = open();
  view.handlers.next();
  view.handlers.back();
  assert.equal(view.state.step, CreatorStep.SPECIES);
  view.handlers.cancel();
  assert.equal(view.visible, false);
  assert.equal(results.cancelled, 1);
});

test('concluir na revisão entrega a ficha validada e fecha o criador', () => {
  const { view, results } = open();
  view.handlers.change((draft) => ({ ...draft, name: '  Tordek ' }));
  advanceTo(view, CreatorStep.REVIEW);
  view.handlers.next();
  assert.equal(view.visible, false);
  assert.equal(results.completed.length, 1);
  assert.equal(results.completed[0].name, 'Tordek');
});

test('reroll gera novos valores apenas no método de rolagem', () => {
  const { view } = open();
  const before = view.state.draft.baseScores;
  view.handlers.reroll();
  assert.deepEqual(view.state.draft.baseScores, before);
  view.handlers.method('random');
  const rolled = view.state.draft.abilityPool;
  view.handlers.reroll();
  assert.notDeepEqual(view.state.draft.abilityPool, rolled);
});

test('depois de fechado, o criador ignora comandos que chegarem (ex.: tecla num botão escondido)', () => {
  const { view, results } = open();
  view.handlers.change((draft) => ({ ...draft, name: 'Tordek' }));
  advanceTo(view, CreatorStep.REVIEW);
  view.handlers.next();
  view.handlers.next();
  view.handlers.cancel();
  view.handlers.change((draft) => ({ ...draft, name: 'Outro' }));
  assert.equal(results.completed.length, 1);
  assert.equal(results.cancelled, 0);
});

import { AbilityMethod } from '../character/abilityGeneration.js';
import { createCharacter } from '../character/character.js';
import { createDraft, withAbilityMethod } from '../character/characterDraft.js';
import { CREATOR_STEPS, stepProblem } from '../character/creatorFlow.js';

export class CharacterCreator {
  constructor({ view, random }) {
    this.view = view;
    this.random = random;
    this.callbacks = null;
    this.isOpen = false;
    this.index = 0;
    this.draft = createDraft();
    this.showProblem = false;
    view.bind(this.whileOpen({
      change: (update) => this.change(update),
      method: (method) => this.change((draft) => withAbilityMethod(draft, method, this.random)),
      reroll: () => this.reroll(),
      next: () => this.next(),
      back: () => this.back(),
      cancel: () => this.close(() => this.callbacks.onCancel()),
    }));
  }

  whileOpen(handlers) {
    return Object.fromEntries(Object.entries(handlers).map(([name, handler]) => [
      name,
      (...args) => (this.isOpen ? handler(...args) : undefined),
    ]));
  }

  get step() {
    return CREATOR_STEPS[this.index];
  }

  open(callbacks) {
    this.callbacks = callbacks;
    this.isOpen = true;
    this.index = 0;
    this.draft = createDraft();
    this.showProblem = false;
    this.view.show();
    this.render();
  }

  change(update) {
    this.draft = update(this.draft);
    this.render();
  }

  reroll() {
    if (this.draft.abilityMethod !== AbilityMethod.RANDOM) return;
    this.change((draft) => withAbilityMethod(draft, AbilityMethod.RANDOM, this.random));
  }

  next() {
    if (stepProblem(this.step, this.draft) !== null) {
      this.showProblem = true;
      this.render();
      return;
    }
    if (this.index === CREATOR_STEPS.length - 1) {
      this.finish();
      return;
    }
    this.moveTo(this.index + 1);
  }

  back() {
    if (this.index === 0) return;
    this.moveTo(this.index - 1);
  }

  moveTo(index) {
    this.index = index;
    this.showProblem = false;
    this.render();
  }

  finish() {
    const result = createCharacter(this.draft);
    if (!result.ok) return;
    this.close(() => this.callbacks.onComplete(result.character));
  }

  close(notify) {
    this.isOpen = false;
    this.view.hide();
    notify();
  }

  render() {
    const problem = stepProblem(this.step, this.draft);
    this.view.render({
      step: this.step,
      index: this.index,
      total: CREATOR_STEPS.length,
      draft: this.draft,
      problem,
      showProblem: this.showProblem,
    });
  }
}

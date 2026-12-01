import { STEP_RENDERERS } from './creatorStepViews.js';
import { STEP_TITLES } from './characterLabels.js';

const NextLabel = Object.freeze({
  CONTINUE: 'Próximo',
  FINISH: 'Começar aventura',
});

function focusedKey(document) {
  return document.activeElement?.dataset?.focusKey ?? null;
}

function restoreFocus(container, key, selection) {
  if (key === null) return;
  const target = container.querySelector(`[data-focus-key="${key}"]`);
  if (target === null) return;
  target.focus();
  if (selection !== null && typeof target.setSelectionRange === 'function') {
    target.setSelectionRange(selection.start, selection.end);
  }
}

function currentSelection(document) {
  const active = document.activeElement;
  if (typeof active?.selectionStart !== 'number') return null;
  return { start: active.selectionStart, end: active.selectionEnd };
}

export class CharacterCreatorView {
  constructor({ document, root, title, progress, content, problem, backButton, nextButton, cancelButton }) {
    this.document = document;
    this.root = root;
    this.title = title;
    this.progress = progress;
    this.content = content;
    this.problem = problem;
    this.backButton = backButton;
    this.nextButton = nextButton;
    this.cancelButton = cancelButton;
    this.handlers = null;
    this.renderedStep = null;
  }

  bind(handlers) {
    this.handlers = handlers;
    this.backButton.addEventListener('click', () => handlers.back());
    this.nextButton.addEventListener('click', () => handlers.next());
    this.cancelButton.addEventListener('click', () => handlers.cancel());
    this.root.addEventListener('keydown', (event) => this.handleKey(event));
  }

  handleKey(event) {
    if (event.key === 'Escape') this.handlers.cancel();
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') this.handlers.next();
  }

  show() {
    this.root.hidden = false;
  }

  hide() {
    if (this.root.contains(this.document.activeElement)) this.document.activeElement.blur();
    this.root.hidden = true;
    this.renderedStep = null;
  }

  render({ step, index, total, draft, problem, showProblem }) {
    const key = focusedKey(this.document);
    const selection = currentSelection(this.document);
    const stepChanged = step !== this.renderedStep;
    this.title.textContent = STEP_TITLES[step];
    this.progress.textContent = `Etapa ${index + 1} de ${total}`;
    this.content.replaceChildren(...STEP_RENDERERS[step](this.document, draft, this.handlers));
    this.problem.textContent = showProblem && problem !== null ? problem : '';
    this.backButton.disabled = index === 0;
    this.nextButton.textContent = index === total - 1 ? NextLabel.FINISH : NextLabel.CONTINUE;
    this.renderedStep = step;
    if (stepChanged) {
      this.focusFirstControl();
      return;
    }
    restoreFocus(this.content, key, selection);
  }

  focusFirstControl() {
    const first = this.content.querySelector('input, [aria-pressed="true"], select, button');
    (first ?? this.nextButton).focus();
  }
}

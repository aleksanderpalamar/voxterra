export function element(document, tag, { className, text, attributes = {}, on = {} } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  Object.entries(on).forEach(([type, listener]) => node.addEventListener(type, listener));
  children.forEach((child) => node.append(child));
  return node;
}

function choiceButton(document, { legend, option, selected, onSelect }) {
  return element(document, 'button', {
    className: 'choice-card',
    attributes: { type: 'button', 'aria-pressed': String(option.id === selected), 'data-focus-key': `${legend}:${option.id}` },
    on: { click: () => onSelect(option.id) },
  }, [
    element(document, 'span', { className: 'choice-title', text: option.title }),
    element(document, 'span', { className: 'choice-detail', text: option.detail ?? '' }),
  ]);
}

export function choiceGroup(document, { legend, options, selected, onSelect }) {
  const buttons = options.map((option) => choiceButton(document, { legend, option, selected, onSelect }));
  return element(document, 'fieldset', { className: 'choice-group' }, [
    element(document, 'legend', { text: legend }),
    element(document, 'div', { className: 'choice-grid' }, buttons),
  ]);
}

export function selectField(document, { label, options, value, onChange, focusKey }) {
  const select = element(document, 'select', {
    attributes: { 'aria-label': label, 'data-focus-key': focusKey },
    on: { change: (event) => onChange(event.target.value) },
  }, options.map((option) => element(document, 'option', { text: option.label, attributes: { value: option.value } })));
  select.value = String(value);
  return select;
}

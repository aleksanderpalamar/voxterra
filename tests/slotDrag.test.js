import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DropAmount } from '../src/inventory/droppedItems.js';
import { SlotDrag } from '../src/ui/slotDrag.js';

function fakeDocument() {
  const listeners = {};
  return {
    listeners,
    addEventListener: (type, listener) => { listeners[type] = listener; },
    createElement: () => ({ style: {}, classList: { toggle() {} }, getContext: () => ({ drawImage() {} }), remove() {} }),
    body: { append() {} },
  };
}

const PANEL = { getBoundingClientRect: () => ({ left: 100, right: 500, top: 100, bottom: 400 }) };
const ICON = { width: 48, height: 48 };

function setup() {
  const document = fakeDocument();
  const drops = [];
  const drag = new SlotDrag({ document, panel: PANEL, onDrop: (index, amount) => drops.push([index, amount]) });
  const pointer = (type, clientX, clientY, extra = {}) => document.listeners[type]({ clientX, clientY, shiftKey: false, ...extra });
  return { drag, drops, pointer };
}

test('clique sem arrastar não solta nada e não engole o clique', () => {
  const { drag, drops, pointer } = setup();
  drag.begin({ button: 0, clientX: 200, clientY: 200 }, 2, ICON);
  pointer('pointerup', 201, 200);
  assert.deepEqual(drops, []);
  assert.equal(drag.consumeClick(), false);
});

test('arrastar para fora solta a pilha; com Shift solta 1', () => {
  const { drag, drops, pointer } = setup();
  drag.begin({ button: 0, clientX: 200, clientY: 200 }, 2, ICON);
  pointer('pointermove', 600, 200);
  pointer('pointerup', 600, 200);
  drag.begin({ button: 0, clientX: 200, clientY: 200 }, 3, ICON);
  pointer('pointermove', 50, 50);
  pointer('pointerup', 50, 50, { shiftKey: true });
  assert.deepEqual(drops, [[2, DropAmount.ALL], [3, DropAmount.ONE]]);
});

test('arrastar e soltar dentro da janela cancela', () => {
  const { drag, drops, pointer } = setup();
  drag.begin({ button: 0, clientX: 200, clientY: 200 }, 2, ICON);
  pointer('pointermove', 300, 300);
  pointer('pointerup', 300, 300);
  assert.deepEqual(drops, []);
});

test('depois de um arraste, o próximo clique simples volta a funcionar', () => {
  const { drag, pointer } = setup();
  drag.begin({ button: 0, clientX: 200, clientY: 200 }, 2, ICON);
  pointer('pointermove', 600, 200);
  pointer('pointerup', 600, 200);
  drag.begin({ button: 0, clientX: 200, clientY: 200 }, 0, ICON);
  pointer('pointerup', 200, 200);
  assert.equal(drag.consumeClick(), false);
});

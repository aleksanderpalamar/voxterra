import { carryCapacity, dragCapacity } from '../inventory/carrying.js';
import { ITEMS } from '../inventory/items.js';

const EMPTY_NAME = 'Vazio';
const NO_SHORTCUT = '—';

function formatPounds(weight) {
  return Number.isInteger(weight) ? String(weight) : weight.toFixed(1);
}

function formatWeight(weight) {
  return `${formatPounds(weight)} lb`;
}

function shortcutKeyFor(hotbar, item) {
  const index = hotbar.snapshot().indexOf(item);
  return index === -1 ? null : String(index + 1);
}

function describeSlot(slot, index, hotbar, selectedSlot) {
  if (slot === null) {
    return { index, item: null, name: EMPTY_NAME, count: 0, weight: '', shortcut: null, selected: index === selectedSlot };
  }
  const { name, weight } = ITEMS[slot.item];
  return {
    index,
    item: slot.item,
    name,
    count: slot.count,
    weight: formatWeight(weight * slot.count),
    shortcut: shortcutKeyFor(hotbar, slot.item),
    selected: index === selectedSlot,
  };
}

export function describeInventory({ inventory, hotbar, strength, selectedSlot }) {
  const weight = inventory.weight();
  const bag = inventory.hasBag ? `${ITEMS.bag.name} equipada` : 'Sem bolsa';
  return {
    slots: inventory.slots.map((slot, index) => describeSlot(slot, index, hotbar, selectedSlot)),
    bag: `${bag} · ${inventory.capacity} espaços`,
    load: `Carga ${formatPounds(weight)}/${carryCapacity(strength)} lb (máximo ${dragCapacity(strength)} lb)`,
    shortcuts: hotbar.snapshot().map((item, index) => ({ key: String(index + 1), name: item === null ? NO_SHORTCUT : ITEMS[item].name })),
    canAssign: selectedSlot !== null && (inventory.slots[selectedSlot] ?? null) !== null,
  };
}

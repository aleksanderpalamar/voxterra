import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { Load, carryCapacity, loadOf } from '../inventory/carrying.js';
import { ITEMS } from '../inventory/items.js';

const EMPTY_NAME = 'Vazio';
const EMPTY_SELECTION = 'Atalho vazio · I para atribuir';

const NOTICE_TEXTS = Object.freeze({
  [InventoryNotice.NO_SPACE]: 'Inventário cheio',
  [InventoryNotice.TOO_HEAVY]: 'Pesado demais para carregar',
  [InventoryNotice.NO_ITEM]: 'Sem esse item no inventário',
  [InventoryNotice.NOT_PLACEABLE]: 'Esse item não pode ser colocado',
  [InventoryNotice.ITEMS_DROPPED]: 'Seus pertences ficaram onde você caiu',
  [InventoryNotice.ITEMS_RECOVERED]: 'Pertences recuperados',
  [InventoryNotice.CHEST_OWNED]: 'Este baú pertence aos moradores · insistir é furto',
  [InventoryNotice.CHEST_STOLEN]: 'Furto! O povoado perdeu a confiança em você e agora te chama de Ladrão',
  [InventoryNotice.BED_OWNED]: 'Esta cama é de um morador · pague hospedagem para dormir aqui',
  [InventoryNotice.ANIMAL_RESTING]: 'Este animal ainda não tem nada para dar',
  [InventoryNotice.ANIMAL_RELEASED]: 'O animal agora vive aqui',
  [InventoryNotice.NEEDS_AXE]: 'Você precisa de um machado para cortar madeira',
  [InventoryNotice.NEEDS_PICKAXE]: 'Você precisa de uma picareta para minerar pedra',
  [InventoryNotice.NEEDS_SHOVEL]: 'Você precisa de uma pá para cavar terra',
});

function formatWeight(weight) {
  return Number.isInteger(weight) ? String(weight) : weight.toFixed(1);
}

function describeLoad(inventory, strength) {
  const weight = inventory.weight();
  const heavy = loadOf(weight, strength) === Load.HEAVY;
  const text = `Carga ${formatWeight(weight)}/${carryCapacity(strength)} lb`;
  return { text: heavy ? `${text} · sobrecarregado` : text, heavy };
}

export function describeHotbar(hotbar, inventory, strength) {
  const slots = hotbar.snapshot().map((item, index) => ({
    key: String(index + 1),
    item,
    name: item === null ? EMPTY_NAME : ITEMS[item].name,
    count: item === null ? 0 : inventory.count(item),
    selected: index === hotbar.selectedIndex,
  }));
  const selected = slots[hotbar.selectedIndex];
  return {
    slots,
    selectedName: selected.item === null ? EMPTY_SELECTION : `${selected.name} (${selected.count})`,
    load: describeLoad(inventory, strength),
  };
}

export function inventoryNoticeText(notice) {
  return NOTICE_TEXTS[notice];
}

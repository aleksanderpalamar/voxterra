import { AimKind } from '../inventory/aim.js';
import { ITEMS } from '../inventory/items.js';

const PICK_UP_HINT = '[F]';

export function describePickup(aimed) {
  if (aimed === null) return null;
  if (aimed.kind === AimKind.STASH) return `Recuperar pertences ${PICK_UP_HINT}`;
  const { item, count } = aimed.entry;
  const amount = count > 1 ? ` ×${count}` : '';
  return `Pegar ${ITEMS[item].name}${amount} ${PICK_UP_HINT}`;
}

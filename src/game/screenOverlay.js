import { KeyBinding, hotbarSlotFromKey } from '../input/keyBindings.js';

export const ScreenExit = Object.freeze({
  STAY: 'stay',
  TO_GAME: 'to-game',
  TO_MENU: 'to-menu',
});

export function inventoryOverlay({ inventoryScreen, inventory }) {
  return Object.freeze({
    open: () => inventoryScreen.open(),
    close: () => inventoryScreen.close(),
    key(code) {
      if (code === KeyBinding.ESCAPE) return ScreenExit.TO_MENU;
      if (code === KeyBinding.INVENTORY) return ScreenExit.TO_GAME;
      const slot = hotbarSlotFromKey(code, inventory.hotbar.size);
      if (slot !== null) inventoryScreen.assignShortcut(slot);
      return ScreenExit.STAY;
    },
  });
}

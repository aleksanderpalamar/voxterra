import { inventoryNoticeText } from '../hud/hotbarDisplay.js';
import { NoticeView } from '../hud/noticeView.js';
import { InventoryScreen } from '../ui/inventoryScreen.js';
import { InventoryScreenView } from '../ui/inventoryScreenView.js';
import { InventorySession } from './inventorySession.js';

export function createInventoryComponents({ document, window, requireElement, world, createIcon }) {
  const notices = new NoticeView({ element: requireElement('action-notice'), window });
  const inventory = new InventorySession({ world, onNotice: (notice) => notices.show(inventoryNoticeText(notice)) });
  const inventoryScreen = new InventoryScreen({
    session: inventory,
    view: new InventoryScreenView({
      document,
      root: requireElement('inventory-screen'),
      bag: requireElement('inventory-bag'),
      load: requireElement('inventory-load'),
      slots: requireElement('inventory-slots'),
      shortcuts: requireElement('inventory-shortcuts'),
      createIcon,
    }),
  });
  return { inventory, inventoryScreen };
}

import { inventoryNoticeText } from '../hud/hotbarDisplay.js';
import { NoticeView } from '../hud/noticeView.js';
import { withNoticeCooldown } from '../hud/noticeCooldown.js';
import { describePickup } from '../hud/pickupPrompt.js';
import { InventoryScreen } from '../ui/inventoryScreen.js';
import { InventoryScreenView } from '../ui/inventoryScreenView.js';
import { InventorySession } from './inventorySession.js';

export function createInventoryComponents({ document, window, requireElement, world, player, createIcon }) {
  const notices = new NoticeView({ element: requireElement('action-notice'), window });
  const onNotice = withNoticeCooldown((notice) => notices.show(inventoryNoticeText(notice)), () => window.performance.now() / 1000);
  const inventory = new InventorySession({ world, onNotice });
  const inventoryScreen = new InventoryScreen({
    session: inventory,
    player,
    view: new InventoryScreenView({
      document,
      root: requireElement('inventory-screen'),
      panel: requireElement('inventory-panel'),
      bag: requireElement('inventory-bag'),
      load: requireElement('inventory-load'),
      slots: requireElement('inventory-slots'),
      shortcuts: requireElement('inventory-shortcuts'),
      createIcon,
    }),
  });
  const prompt = requireElement('pickup-prompt');
  inventory.onAim((aimed) => {
    const text = describePickup(aimed);
    prompt.textContent = text ?? '';
    prompt.hidden = text === null;
  });
  return { inventory, inventoryScreen };
}

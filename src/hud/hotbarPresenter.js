import { describeHotbar } from './hotbarDisplay.js';

export function bindHotbarDisplay({ inventory, hotbarView, hud }) {
  const refresh = () => {
    const { hotbar, strength } = inventory;
    const view = describeHotbar(hotbar, inventory.inventory, strength);
    hotbarView.render(view);
    hud.setSelectedBlock(view.selectedName);
  };
  inventory.onChange(refresh);
  refresh();
}

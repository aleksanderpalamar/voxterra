import { TILE_SIZE } from '../render/tilePainters.js';
import { createBlockIconFactory } from '../hud/blockIcons.js';
import { createItemIconFactory } from '../hud/itemIcons.js';
import { HotbarView } from '../hud/hotbarView.js';
import { HudView } from '../hud/hudView.js';
import { FpsCounter } from '../hud/fpsCounter.js';
import { DebugPanel } from '../hud/debugPanel.js';
import { DebugOverlay } from '../hud/debugOverlay.js';
import { CULTURES } from '../society/cultures.js';
import { TargetInfo } from '../hud/targetInfo.js';
import { TargetLabel } from '../hud/targetLabel.js';
import { signTextAt } from '../settlement/signs.js';
import { WallProp, wallPropOf } from '../world/wallProps.js';
import { StatsPanel } from '../hud/statsPanel.js';
import { bindHotbarDisplay } from '../hud/hotbarPresenter.js';
import { createStoredFlag } from '../persistence/storedFlag.js';

const STATS_PANEL_PREFERENCE = 'voxterra.hud.stats-panel';

function createHotbarView({ document, requireElement, tiles }) {
  return new HotbarView({
    document,
    slots: requireElement('hotbar'),
    load: requireElement('hotbar-load'),
    createIcon: createItemIconFactory(document, tiles, TILE_SIZE),
  });
}

function describeSettlement(settlement) {
  if (settlement === null) return null;
  return { name: settlement.name, cultureName: CULTURES[settlement.culture].name, position: settlement.position };
}

function readSign(world, inspector, position) {
  if (wallPropOf(world.getBlock(position.x, position.y, position.z))?.prop !== WallProp.SIGN) return null;
  return signTextAt(inspector.settlements.plansAround(position.x, position.z), position);
}

export function createHudComponents({ document, requireElement, storage, tiles, inspector, world, inventory, clock }) {
  const createIcon = createBlockIconFactory(document, tiles, TILE_SIZE);
  const hud = new HudView({ fps: requireElement('fps'), selectedBlock: requireElement('selected-block') });
  bindHotbarDisplay({ inventory, hotbarView: createHotbarView({ document, requireElement, tiles }), hud });
  return {
    hud,
    fpsCounter: new FpsCounter(),
    statsPanel: new StatsPanel({
      element: requireElement('stats-panel'),
      preference: createStoredFlag(storage, STATS_PANEL_PREFERENCE, true),
    }),
    debugOverlay: new DebugOverlay(
      new DebugPanel(requireElement('debug-panel')),
      (x, z) => inspector.columnAt(x, z),
      () => ({ hour: clock.hour, day: clock.day }),
      (x, z) => describeSettlement(inspector.settlements.atlas.nearestSettlement(x, z)),
    ),
    targetInfo: new TargetInfo(
      new TargetLabel(requireElement('target-block'), document, createIcon),
      ({ x, y, z }) => world.getBlock(x, y, z),
      (position) => readSign(world, inspector, position),
    ),
  };
}

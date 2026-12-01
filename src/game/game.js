import { GameState } from './gameState.js';
import { LockState } from '../input/pointerLock.js';
import { MouseButton } from '../input/mouseInput.js';
import { IDLE_INTENT, hotbarSlotFromKey, isMoving, readMovementIntent } from '../input/keyBindings.js';
import { breakBlock, placeBlock } from '../interaction/blockInteraction.js';
import { blockName } from '../world/blockTypes.js';
import { createKeyActions } from './keyActions.js';

const MAX_FRAME_TIME = 0.05;
const MOUSE_SENSITIVITY = 0.0022;

export class Game {
  constructor(dependencies) {
    this.world = dependencies.world;
    this.player = dependencies.player;
    this.targeting = dependencies.targeting;
    this.hotbar = dependencies.hotbar;
    this.keyboard = dependencies.keyboard;
    this.mouse = dependencies.mouse;
    this.pointerLock = dependencies.pointerLock;
    this.view = dependencies.view;
    this.streamer = dependencies.streamer;
    this.hud = dependencies.hud;
    this.hotbarView = dependencies.hotbarView;
    this.menu = dependencies.menu;
    this.fpsCounter = dependencies.fpsCounter;
    this.statsPanel = dependencies.statsPanel;
    this.debugOverlay = dependencies.debugOverlay;
    this.targetInfo = dependencies.targetInfo;
    this.characterSession = dependencies.characterSession;
    this.autosave = dependencies.autosave;
    this.characterGate = dependencies.characterGate;
    this.leafDecay = dependencies.leafDecay;
    this.state = GameState.LOADING;
  }

  start() {
    this.bindMenu();
    this.bindControls();
    this.bindHotbar();
    this.enterMenu();
    this.menu.setReady(true);
  }

  bindMenu() {
    this.menu.bind({ onPlay: () => this.characterGate.enter(() => this.pointerLock.request()) });
    this.pointerLock.onChange((lockState) => this.handleLockChange(lockState));
    this.pointerLock.onError(() => this.menu.showLockFailure());
  }

  bindControls() {
    this.mouse.onLook((dx, dy) => this.player.look(-dx * MOUSE_SENSITIVITY, -dy * MOUSE_SENSITIVITY));
    this.mouse.onButton((button) => this.handleMouseButton(button));
    this.mouse.onScroll((direction) => this.hotbar.cycle(direction));
    this.keyboard.onKeyPressed((code) => this.handleKey(code));
    this.keyActions = createKeyActions(this);
  }

  bindHotbar() {
    this.hotbar.onChange((index, blockType) => this.showSelection(index, blockType));
    this.showSelection(this.hotbar.selectedIndex, this.hotbar.selectedBlock);
  }

  showSelection(index, blockType) {
    this.hotbarView.highlight(index);
    this.hud.setSelectedBlock(blockName(blockType));
  }

  handleLockChange(lockState) {
    if (lockState === LockState.LOCKED) {
      this.enterPlaying();
      return;
    }
    this.enterMenu();
  }

  enterPlaying() {
    this.state = GameState.PLAYING;
    this.menu.markResumable();
    this.characterSession.activate(this.characterGate.character);
    this.menu.hide();
  }

  enterMenu() {
    if (this.state === GameState.PLAYING) this.autosave.saveNow();
    this.state = GameState.MENU;
    this.keyboard.clear();
    this.targeting.clear();
    this.characterSession.closeSheet();
    this.menu.show();
  }

  handleKey(code) {
    if (this.state !== GameState.PLAYING) return;
    const action = this.keyActions[code];
    if (action) {
      action();
      return;
    }
    const slot = hotbarSlotFromKey(code, this.hotbar.size);
    if (slot === null) return;
    this.hotbar.select(slot);
  }

  handleMouseButton(button) {
    const target = this.targeting.current;
    if (this.state !== GameState.PLAYING || target === null || !this.characterSession.canAct()) return;
    switch (button) {
      case MouseButton.PRIMARY:
        breakBlock(this.world, target.position);
        break;
      case MouseButton.SECONDARY:
        placeBlock(this.world, target, this.hotbar.selectedBlock, this.player.bounds());
        break;
      default:
        return;
    }
    this.refreshTarget();
  }

  refreshTarget() {
    if (this.state !== GameState.PLAYING) {
      this.targeting.clear();
      return;
    }
    this.targeting.update(this.player.eyePosition(), this.player.lookDirection());
  }

  currentIntent() {
    if (this.state !== GameState.PLAYING || !this.characterSession.canAct()) return IDLE_INTENT;
    return readMovementIntent((code) => this.keyboard.isPressed(code));
  }

  frame(elapsed) {
    const dt = Math.min(elapsed, MAX_FRAME_TIME);
    const intent = this.currentIntent();
    if (this.state === GameState.PLAYING) {
      this.characterSession.update(dt, { moving: isMoving(intent) });
      this.autosave.update(dt);
      this.leafDecay.update(dt);
    }
    this.player.update(dt, intent);
    this.streamer.update(this.player.position);
    this.refreshTarget();
    this.targetInfo.update(this.targeting.current);
    this.view.update(dt, this.player, this.targeting.current);
    this.view.render();
    this.debugOverlay.update(this.player.position);
    this.reportFps(elapsed);
  }

  reportFps(elapsed) {
    const fps = this.fpsCounter.tick(elapsed);
    if (fps === null) return;
    this.hud.setFps(fps);
  }
}

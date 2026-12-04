import { GameState } from './gameState.js';
import { LockState } from '../input/pointerLock.js';
import { IDLE_INTENT, IN_WORLD_CAPTURED_KEYS, KeyBinding, hotbarSlotFromKey, isMoving, readMovementIntent } from '../input/keyBindings.js';
import { createKeyActions } from './keyActions.js';
import { MAX_PHYSICS_STEP } from '../player/movement.js';
import { appearanceOf } from '../appearance/appearance.js';
import { PointerActions } from './pointerActions.js';
import { createViewer } from './viewer.js';
import { ScreenExit, inventoryOverlay } from './screenOverlay.js';
import { shadowCasters } from '../lighting/shadowCasters.js';

const MOUSE_SENSITIVITY = 0.0022;

export class Game {
  constructor(dependencies) {
    this.world = dependencies.world;
    this.player = dependencies.player;
    this.targeting = dependencies.targeting;
    this.inventory = dependencies.inventory;
    this.inventoryScreen = dependencies.inventoryScreen;
    this.keyboard = dependencies.keyboard;
    this.mouse = dependencies.mouse;
    this.pointerLock = dependencies.pointerLock;
    this.view = dependencies.view;
    this.cameraRig = dependencies.cameraRig;
    this.characterView = dependencies.characterView;
    this.streamer = dependencies.streamer;
    this.hud = dependencies.hud;
    this.menu = dependencies.menu;
    this.fpsCounter = dependencies.fpsCounter;
    this.statsPanel = dependencies.statsPanel;
    this.debugOverlay = dependencies.debugOverlay;
    this.targetInfo = dependencies.targetInfo;
    this.characterSession = dependencies.characterSession;
    this.combat = dependencies.combat;
    this.autosave = dependencies.autosave;
    this.characterGate = dependencies.characterGate;
    this.leafDecay = dependencies.leafDecay;
    this.clock = dependencies.clock;
    this.residents = dependencies.residents;
    this.town = dependencies.town;
    this.chests = dependencies.chests;
    this.animals = dependencies.animals;
    this.beds = dependencies.beds;
    this.sleep = dependencies.sleep;
    this.signBoards = dependencies.signBoards;
    this.screen = null;
    this.state = GameState.LOADING;
  }

  start() {
    this.bindMenu();
    this.bindControls();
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
    this.mouse.onScroll((direction) => this.inventory.hotbar.cycle(direction));
    this.keyboard.onKeyPressed((code) => this.handleKey(code));
    this.viewer = createViewer(this);
    const inventoryScreen = inventoryOverlay(this);
    this.keyActions = createKeyActions({ ...this, openInventory: () => this.openScreen(inventoryScreen), openScreen: (screen) => this.openScreen(screen) });
    this.pointerActions = new PointerActions(this);
  }

  handleLockChange(lockState) {
    if (lockState === LockState.LOCKED) {
      this.enterPlaying();
      return;
    }
    if (this.state === GameState.SCREEN) return;
    this.enterMenu();
  }

  openScreen(screen) {
    if (!this.characterSession.canAct()) return;
    this.state = GameState.SCREEN;
    this.screen = screen;
    this.keyboard.clear();
    screen.open((exit) => this.closeScreen(exit));
    this.pointerLock.release();
  }

  closeScreen(exit) {
    if (this.state !== GameState.SCREEN) return;
    this.screen.close();
    this.screen = null;
    if (exit === ScreenExit.TO_MENU) {
      this.enterMenu();
      return;
    }
    this.state = GameState.MENU;
    this.pointerLock.request();
  }

  handleScreenKey(code) {
    const exit = this.screen.key(code);
    if (exit !== ScreenExit.STAY) this.closeScreen(exit);
  }

  enterPlaying() {
    this.state = GameState.PLAYING;
    this.keyboard.setCapturedKeys(IN_WORLD_CAPTURED_KEYS);
    this.menu.markResumable();
    this.characterSession.activate(this.characterGate.character);
    this.combat.arm(this.characterGate.character);
    this.characterView.dress(appearanceOf(this.characterGate.character));
    this.menu.hide();
  }

  isInWorld() {
    return this.state === GameState.PLAYING || this.state === GameState.SCREEN;
  }

  enterMenu() {
    if (this.isInWorld()) this.autosave.saveNow();
    this.state = GameState.MENU;
    this.keyboard.clear();
    this.keyboard.setCapturedKeys([]);
    this.targeting.clear();
    this.characterSession.closeSheet();
    this.menu.show();
  }

  handleKey(code) {
    if (this.state === GameState.SCREEN) {
      this.handleScreenKey(code);
      return;
    }
    if (this.state !== GameState.PLAYING) return;
    const action = this.keyActions[code];
    if (action) {
      action();
      return;
    }
    const slot = hotbarSlotFromKey(code, this.inventory.hotbar.size);
    if (slot === null) return;
    this.inventory.hotbar.select(slot);
  }

  handleMouseButton(button) {
    if (this.state !== GameState.PLAYING || !this.characterSession.canAct()) return;
    this.pointerActions.press(button);
    this.refreshTarget();
  }

  refreshTarget() {
    if (this.state !== GameState.PLAYING) {
      this.targeting.clear();
      this.inventory.clearAim();
      return;
    }
    const eye = this.player.eyePosition();
    const direction = this.player.lookDirection();
    const block = this.targeting.update(eye, direction);
    this.inventory.aim(eye, direction, block?.distance ?? this.targeting.reach);
  }

  currentIntent() {
    if (this.state !== GameState.PLAYING || !this.characterSession.canAct()) return IDLE_INTENT;
    return readMovementIntent((code) => this.keyboard.isPressed(code));
  }

  frame(elapsed) {
    const dt = Math.min(elapsed, MAX_PHYSICS_STEP);
    const intent = this.currentIntent();
    if (this.isInWorld()) {
      this.characterSession.update(dt, { moving: isMoving(intent) });
      this.sleep.update();
      this.combat.update(dt);
      this.autosave.update(dt);
      this.leafDecay.update(dt);
      this.clock.advance(dt);
    }
    this.view.setTime(this.clock.hour);
    this.player.update(dt, intent);
    this.streamer.update(this.player.position);
    this.refreshTarget();
    this.targetInfo.update(this.targeting.current);
    this.characterView.update(dt, this.player, this.cameraRig.mode);
    this.residents.update(dt, this.residentContext());
    this.animals.update(dt, this.residentContext());
    this.signBoards.update(dt, this.player.position);
    this.view.castShadows(shadowCasters(this.player, this.residents.visibleAgents()));
    this.view.reflectFigures([this.characterView.avatar, ...this.residents.visibleAvatars()], this.player.position);
    this.view.update(dt, this.cameraRig.viewpoint(this.player), this.player.position, this.targeting.current);
    this.view.render();
    this.debugOverlay.update(this.player.position);
    this.reportFps(elapsed);
  }

  residentContext() {
    return { inWorld: this.isInWorld(), playing: this.state === GameState.PLAYING, player: this.player, hour: this.clock.hour, blockTarget: this.targeting.current, species: this.characterSession.character?.species ?? null, trustIn: (settlementId) => this.town.trustIn(settlementId) };
  }

  reportFps(elapsed) {
    const fps = this.fpsCounter.tick(elapsed);
    if (fps === null) return;
    this.hud.setFps(fps);
  }
}

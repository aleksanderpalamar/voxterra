import { ChunkedWorld } from './src/world/chunkedWorld.js';
import { ChunkGenerator } from './src/world/chunkGenerator.js';
import { LeafDecay } from './src/world/leafDecay.js';
import { CHUNK_SIZE, WORLD_HEIGHT } from './src/world/chunkLayout.js';
import { STREAMING_SETTINGS } from './src/world/chunkStreamer.js';
import { createTargetQuery } from './src/world/worldQueries.js';
import { Keyboard } from './src/input/keyboard.js';
import { MouseInput } from './src/input/mouseInput.js';
import { LockState, PointerLock } from './src/input/pointerLock.js';
import { BlockTargeting } from './src/interaction/blockTargeting.js';
import { RenderContext } from './src/render/renderContext.js';
import { TILE_SIZE, paintAllTiles } from './src/render/tilePainters.js';
import { createItemIconFactory } from './src/hud/itemIcons.js';
import { MenuMode, StartScreen } from './src/ui/startScreen.js';
import { Game } from './src/game/game.js';
import { MainMenu } from './src/game/mainMenu.js';
import { createCharacterComponents } from './src/game/characterWiring.js';
import { createInventoryComponents } from './src/game/inventoryWiring.js';
import { createHudComponents } from './src/game/hudWiring.js';
import { createCombatComponents } from './src/game/combatWiring.js';
import { StashMarkers } from './src/render/stashMarkers.js';
import { SignBoardsView } from './src/render/signBoardsView.js';
import { SignBoards } from './src/game/signBoards.js';
import { DroppedItemsView } from './src/render/droppedItemsView.js';
import { CharacterView } from './src/render/characterView.js';
import { ProjectilesView } from './src/render/projectilesView.js';
import { ParticlesView } from './src/render/particlesView.js';
import { LightningView } from './src/render/lightningView.js';
import { EffectDirector } from './src/effects/effectDirector.js';
import { createHeldItemFactory } from './src/render/heldItemMesh.js';
import { CameraRig } from './src/camera/cameraRig.js';
import { startGameLoop } from './src/game/gameLoop.js';
import { createPlayer, createStreamer, createWorldView, startingPoint } from './src/game/worldSetup.js';
import { WorldClock } from './src/time/worldClock.js';
import { createResidentsSession } from './src/game/residentWiring.js';
import { createSleepSession, createSocialMemory, createTownSession } from './src/game/townWiring.js';
import { createBedOwnership, createBedRules } from './src/game/bedRules.js';
import { createChestSession } from './src/game/chestWiring.js';
import { createAnimalsSession } from './src/game/animalWiring.js';
import { BedSession } from './src/game/bedSession.js';
import { createRespawner } from './src/game/respawner.js';
import { createExecutor } from './src/workers/createExecutor.js';
import { loadSavedWorld, openWorldStore } from './src/persistence/openWorldStore.js';
import { parseWorldMetadata } from './src/persistence/worldMetadata.js';
import { WorldAutosave } from './src/persistence/worldAutosave.js';
import { saveOnPageExit } from './src/persistence/pageLifecycle.js';

const VIEW_DISTANCE = (STREAMING_SETTINGS.loadRadius - 1) * CHUNK_SIZE;
const MAX_RANDOM_SEED = 1_000_000_000;
const LOADING_DELAY_MS = 30;

const Message = Object.freeze({
  LOADING: 'Gerando mundo…',
  WEBGL_UNAVAILABLE: 'WebGL não está disponível neste navegador.',
  WORLD_FAILED: 'Não foi possível gerar o mundo. Recarregue a página.',
});

const MAX_EFFECT_STEP = 0.05;

function requireElement(id) {
  const element = document.getElementById(id);
  if (element === null) throw new Error(`Elemento #${id} não encontrado no HTML.`);
  return element;
}

function resolveSeed(location) {
  const parsed = Number.parseInt(new URLSearchParams(location.search).get('seed') ?? '', 10);
  if (Number.isFinite(parsed)) return parsed;
  return Math.floor(Math.random() * MAX_RANDOM_SEED);
}

function tryCreateRenderContext() {
  try {
    return new RenderContext(requireElement('game-root'), window, VIEW_DISTANCE);
  } catch (error) {
    console.error(error);
    return null;
  }
}

function localStorageOrUndefined() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function reportError(error) {
  console.error(error);
}

function createInput(canvas) {
  const pointerLock = new PointerLock(document, canvas);
  const isLocked = () => pointerLock.state === LockState.LOCKED;
  return { pointerLock, keyboard: new Keyboard(window), mouse: new MouseInput(document, isLocked) };
}

async function buildGame(context, startScreen) {
  const { store, mode: storageMode } = await openWorldStore(window.indexedDB, reportError);
  const saved = await loadSavedWorld(store, parseWorldMetadata, reportError);
  const seed = saved?.seed ?? resolveSeed(window.location);
  const world = new ChunkedWorld(WORLD_HEIGHT);
  const tiles = paintAllTiles();
  const inspector = new ChunkGenerator(seed, WORLD_HEIGHT);
  const executor = createExecutor(navigator, reportError);
  const view = createWorldView({ context, document, world, tiles, seed, executor, onError: reportError });
  const streamer = createStreamer({ world, seed, executor, store, onError: reportError });
  const start = startingPoint(saved, inspector);
  await streamer.loadAround(start);
  await view.build(start);
  const player = createPlayer(world, saved, start);
  const autosave = new WorldAutosave({ world, store, player, seed, character: saved?.character ?? null, onError: reportError });
  const clock = WorldClock.fromSaved(saved?.time);
  autosave.setTimeSource(() => clock.snapshot());
  const social = createSocialMemory({ saved, autosave });
  const bedOwnership = createBedOwnership({ saved, autosave });
  const bedRules = createBedRules({ ownership: bedOwnership, builder: inspector.settlements, memory: social, clock, getBlock: (x, y, z) => world.getBlock(x, y, z) });
  if (saved === null) await autosave.saveNow();
  saveOnPageExit(window, document, autosave);
  const createItemIcon = createItemIconFactory(document, tiles, TILE_SIZE);
  const { inventory, inventoryScreen } = createInventoryComponents({ document, window, requireElement, world, player, createIcon: createItemIcon });
  const droppedItemsView = new DroppedItemsView({ scene: context.scene, createIcon: createItemIcon });
  const stashMarkers = new StashMarkers(context.scene);
  const cameraRig = new CameraRig(createTargetQuery(world));
  const characterView = new CharacterView({
    scene: context.scene,
    overlayRig: context.overlayRig,
    createHeldItem: createHeldItemFactory(createItemIcon),
  });
  inventory.onChange(() => characterView.equip(inventory.equipment()));
  inventory.onChange(() => stashMarkers.sync(inventory.stashes));
  const menu = new MainMenu({
    startScreen,
    autosave,
    menuMode: saved === null ? MenuMode.NEW_WORLD : MenuMode.RESUME,
    storageMode,
    confirm: (message) => window.confirm(message),
    restart: () => window.location.reload(),
    onError: reportError,
  });
  const characterComponents = createCharacterComponents({
    document,
    requireElement,
    random: Math.random,
    saved,
    menu,
    autosave,
    world,
    player,
    inventory,
    respawn: createRespawner({ world, streamer, inspector, player }),
    isSheltered: bedRules.shelters,
  });
  const { characterSession } = characterComponents;
  const town = createTownSession({ memory: social, clock, builder: inspector.settlements, characterSession, inventory, player, document, requireElement, createIcon: createItemIcon, roll: characterSession.roll });
  const residents = createResidentsSession({ scene: context.scene, world, builder: inspector.settlements, bedOwnership, document, requireElement });
  const sleep = createSleepSession({ clock, world, bedRules, characterSession, inventory, residents });
  const effects = new EffectDirector();
  const { combat } = createCombatComponents({ window, requireElement, world, inventory, characterSession, onSwing: (style) => characterView.swing(style), onVisual: (event) => effects.emit(event), random: Math.random });
  const projectilesView = new ProjectilesView(context.scene);
  const particlesView = new ParticlesView(context);
  const lightningView = new LightningView(context.scene);
  const game = new Game({
    world,
    player,
    inventory,
    inventoryScreen,
    view,
    cameraRig,
    characterView,
    streamer,
    menu,
    autosave,
    ...characterComponents,
    combat,
    leafDecay: new LeafDecay({ world }),
    clock,
    residents,
    sleep,
    signBoards: new SignBoards({ world, plansAround: (x, z) => inspector.settlements.plansAround(x, z), view: new SignBoardsView(context.scene, document) }),
    town,
    beds: new BedSession({ inventory, world, ownership: bedOwnership }),
    animals: createAnimalsSession({ scene: context.scene, world, builder: inspector.settlements, saved, autosave, inventory, clock }),
    chests: createChestSession({ saved, autosave, inventory, world, builder: inspector.settlements, memory: social, residents, document, requireElement, createIcon: createItemIcon }),
    targeting: new BlockTargeting(createTargetQuery(world)),
    ...createInput(context.canvas),
    ...createHudComponents({ document, requireElement, storage: localStorageOrUndefined(), tiles, inspector, world, inventory, clock }),
  });
  game.start();
  startGameLoop(window, (elapsed) => {
    game.frame(elapsed);
    droppedItemsView.update(elapsed, inventory.droppedItems.list);
    projectilesView.update(combat.projectiles.list);
    effects.trail(combat.projectiles.list, Math.min(elapsed, MAX_EFFECT_STEP));
    effects.update(Math.min(elapsed, MAX_EFFECT_STEP));
    particlesView.update(effects.particles.list);
    lightningView.update(effects.bolts);
  });
}

function main() {
  const startScreen = new StartScreen({
    root: requireElement('start-screen'),
    playButton: requireElement('play-button'),
    newWorldButton: requireElement('new-world-button'),
    status: requireElement('start-status'),
  });
  const context = tryCreateRenderContext();
  if (context === null) {
    startScreen.setStatus(Message.WEBGL_UNAVAILABLE);
    return;
  }
  startScreen.setStatus(Message.LOADING);
  window.setTimeout(() => {
    buildGame(context, startScreen).catch((error) => {
      reportError(error);
      startScreen.setStatus(Message.WORLD_FAILED);
    });
  }, LOADING_DELAY_MS);
}

main();

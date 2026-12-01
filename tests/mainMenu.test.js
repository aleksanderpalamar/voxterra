import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MainMenu, MenuMessage } from '../src/game/mainMenu.js';
import { StorageMode } from '../src/persistence/openWorldStore.js';
import { MenuMode } from '../src/ui/startScreen.js';

class FakeStartScreen {
  constructor() {
    this.visible = false;
    this.ready = false;
    this.listeners = {};
  }

  onPlay(listener) { this.listeners.play = listener; }
  onNewWorld(listener) { this.listeners.newWorld = listener; }
  show() { this.visible = true; }
  hide() { this.visible = false; }
  setMode(mode) { this.mode = mode; }
  setStatus(message) { this.status = message; }
  setReady(ready) { this.ready = ready; }
}

function setup({ menuMode = MenuMode.NEW_WORLD, storageMode = StorageMode.PERSISTENT, confirmAnswer = true, eraseError = null } = {}) {
  const startScreen = new FakeStartScreen();
  const events = { restarts: 0, confirms: [], errors: [], plays: 0 };
  const menu = new MainMenu({
    startScreen,
    autosave: { erase: async () => { if (eraseError) throw eraseError; } },
    menuMode,
    storageMode,
    confirm: (message) => { events.confirms.push(message); return confirmAnswer; },
    restart: () => { events.restarts += 1; },
    onError: (error) => events.errors.push(error),
  });
  menu.bind({ onPlay: () => { events.plays += 1; } });
  return { startScreen, events, menu };
}

test('show exibe o menu com o modo e a mensagem do mundo novo', () => {
  const { startScreen, menu } = setup();
  menu.show();
  assert.equal(startScreen.visible, true);
  assert.equal(startScreen.mode, MenuMode.NEW_WORLD);
  assert.equal(startScreen.status, MenuMessage.NEW_WORLD);
});

test('depois de jogar, o menu passa a oferecer Continuar', () => {
  const { startScreen, menu } = setup();
  menu.markResumable();
  menu.show();
  assert.equal(startScreen.mode, MenuMode.RESUME);
  assert.equal(startScreen.status, MenuMessage.RESUME);
});

test('sem armazenamento, o menu avisa que o progresso não será guardado', () => {
  const { startScreen, menu } = setup({ storageMode: StorageMode.MEMORY });
  menu.show();
  assert.equal(startScreen.status, MenuMessage.MEMORY_ONLY);
});

test('Play repassa o clique para quem entra no mundo', () => {
  const { startScreen, events } = setup();
  startScreen.listeners.play();
  assert.equal(events.plays, 1);
});

test('falha ao capturar o mouse volta ao menu com o aviso', () => {
  const { startScreen, menu } = setup();
  menu.showLockFailure();
  assert.equal(startScreen.visible, true);
  assert.equal(startScreen.status, MenuMessage.LOCK_FAILED);
});

test('Novo mundo num mundo novo apaga e recarrega sem perguntar', async () => {
  const { startScreen, events } = setup();
  await startScreen.listeners.newWorld();
  assert.deepEqual(events.confirms, []);
  assert.equal(events.restarts, 1);
  assert.equal(startScreen.status, MenuMessage.CREATING_WORLD);
});

test('Novo mundo num mundo em andamento pede confirmação', async () => {
  const refused = setup({ menuMode: MenuMode.RESUME, confirmAnswer: false });
  await refused.startScreen.listeners.newWorld();
  assert.deepEqual(refused.events.confirms, [MenuMessage.CONFIRM_NEW_WORLD]);
  assert.equal(refused.events.restarts, 0);
  const accepted = setup({ menuMode: MenuMode.RESUME });
  await accepted.startScreen.listeners.newWorld();
  assert.equal(accepted.events.restarts, 1);
});

test('falha ao apagar o mundo avisa e libera o menu de novo', async () => {
  const error = new Error('bloqueado');
  const { startScreen, events } = setup({ eraseError: error });
  await startScreen.listeners.newWorld();
  assert.equal(events.restarts, 0);
  assert.deepEqual(events.errors, [error]);
  assert.equal(startScreen.status, MenuMessage.ERASE_FAILED);
  assert.equal(startScreen.ready, true);
});

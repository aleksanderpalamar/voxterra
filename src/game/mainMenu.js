import { StorageMode } from '../persistence/openWorldStore.js';
import { MenuMode } from '../ui/startScreen.js';

export const MenuMessage = Object.freeze({
  NEW_WORLD: 'Clique em Play para começar',
  RESUME: 'Seu progresso é salvo automaticamente',
  MEMORY_ONLY: 'Salvamento indisponível neste navegador: o progresso não será guardado.',
  LOCK_FAILED: 'Não foi possível capturar o mouse. Aguarde um instante e clique em Play novamente.',
  CONFIRM_NEW_WORLD: 'Criar um novo mundo? O mundo atual será apagado.',
  CREATING_WORLD: 'Criando um novo mundo…',
  ERASE_FAILED: 'Não foi possível apagar o mundo salvo. Tente novamente.',
});

export class MainMenu {
  constructor({ startScreen, autosave, menuMode, storageMode, confirm, restart, onError }) {
    this.startScreen = startScreen;
    this.autosave = autosave;
    this.menuMode = menuMode;
    this.storageMode = storageMode;
    this.confirm = confirm;
    this.restart = restart;
    this.onError = onError;
  }

  bind({ onPlay }) {
    this.startScreen.onPlay(onPlay);
    this.startScreen.onNewWorld(() => this.startNewWorld());
  }

  setReady(ready) {
    this.startScreen.setReady(ready);
  }

  markResumable() {
    this.menuMode = MenuMode.RESUME;
  }

  show() {
    this.startScreen.setMode(this.menuMode);
    this.startScreen.setStatus(this.message());
    this.startScreen.show();
  }

  hide() {
    this.startScreen.hide();
  }

  showLockFailure() {
    this.startScreen.setStatus(MenuMessage.LOCK_FAILED);
    this.startScreen.show();
  }

  message() {
    if (this.storageMode === StorageMode.MEMORY) return MenuMessage.MEMORY_ONLY;
    return this.menuMode === MenuMode.RESUME ? MenuMessage.RESUME : MenuMessage.NEW_WORLD;
  }

  async startNewWorld() {
    if (this.menuMode === MenuMode.RESUME && !this.confirm(MenuMessage.CONFIRM_NEW_WORLD)) return;
    this.startScreen.setReady(false);
    this.startScreen.setStatus(MenuMessage.CREATING_WORLD);
    try {
      await this.autosave.erase();
      this.restart();
    } catch (error) {
      this.onError(error);
      this.startScreen.setStatus(MenuMessage.ERASE_FAILED);
      this.startScreen.setReady(true);
    }
  }
}

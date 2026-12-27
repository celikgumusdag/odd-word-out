import { GameState } from '../domain/GameState';
import { InstallPrompt } from '../services/InstallPrompt';
import { showWhenOffline } from '../services/networkStatus';
import { cryptoRandomIndex } from '../services/random';
import { BrowserStorage } from '../services/Storage';
import { registerServiceWorker } from '../services/serviceWorker';
import type { AppContext, ScreenName } from './context';
import { Router } from './Router';
import { SCREENS } from './screens';

/** Composition root: builds the services and connects them to the screens. */
export class App implements AppContext {
  readonly version: string;
  readonly state = new GameState(new BrowserStorage(), cryptoRandomIndex);
  readonly installPrompt = new InstallPrompt();
  private readonly router: Router;

  constructor(version: string, root: HTMLElement) {
    this.version = version;
    this.router = new Router(root, (name) => new SCREENS[name](this));
  }

  start(netStatus: HTMLElement): void {
    this.installPrompt.listen(() => this.router.current?.onInstallPrompt());
    // Never leave a secret word on screen for whoever opens the app next.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.router.current?.isPrivate) this.navigate('wordSelector');
    });
    showWhenOffline(netStatus);
    this.navigate('welcome');
    registerServiceWorker();
  }

  navigate(screen: ScreenName): void {
    document.body.dataset.screen = screen;
    this.router.navigate(screen);
  }
}

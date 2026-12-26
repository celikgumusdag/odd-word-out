import type { Screen } from '../screens/Screen';
import type { ScreenName } from './context';

export type ScreenFactory = (name: ScreenName) => Screen;

/** Shows one screen at a time, together with that screen's stylesheet. */
export class Router {
  private screen: Screen | null = null;
  private readonly root: HTMLElement;
  private readonly createScreen: ScreenFactory;
  private readonly style: HTMLStyleElement;

  constructor(root: HTMLElement, createScreen: ScreenFactory) {
    this.root = root;
    this.createScreen = createScreen;
    // Appended at run time so it always follows the shared stylesheet in the cascade.
    this.style = document.head.appendChild(document.createElement('style'));
  }

  get current(): Screen | null {
    return this.screen;
  }

  navigate(name: ScreenName): void {
    this.screen?.destroy();
    this.screen = this.createScreen(name);
    this.screen.mount(this.root, this.style);
    window.scrollTo(0, 0);
  }
}

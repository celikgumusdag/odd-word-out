import type { AppContext } from '../app/context';
import { Timeouts } from '../components/Timeouts';

/** Base class of a screen: its markup, its stylesheet and its lifecycle. */
export abstract class Screen {
  /** True for screens that may be showing a secret. */
  readonly isPrivate: boolean = false;
  protected readonly app: AppContext;
  /** Cleared automatically when the screen is left. */
  protected readonly timeouts = new Timeouts();
  private readonly template: string;
  private readonly styles: string;
  private root: HTMLElement | null = null;

  constructor(app: AppContext, template: string, styles: string) {
    this.app = app;
    this.template = template;
    this.styles = styles;
  }

  mount(root: HTMLElement, style: HTMLStyleElement): void {
    const template = document.createElement('template');
    template.innerHTML = this.template;
    root.replaceChildren(template.content.cloneNode(true));
    style.textContent = this.styles;
    this.root = root;
    this.onMount();
  }

  destroy(): void {
    this.timeouts.clear();
  }

  onInstallPrompt(): void {}

  protected abstract onMount(): void;

  protected element<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = this.root?.querySelector<T>(selector);
    if (!found) throw new Error(`Missing element: ${selector}`);
    return found;
  }

  protected elements<T extends HTMLElement = HTMLElement>(selector: string): T[] {
    return [...(this.root?.querySelectorAll<T>(selector) ?? [])];
  }

  protected button(selector: string): HTMLButtonElement {
    return this.element<HTMLButtonElement>(selector);
  }

  protected onClick(selector: string, handler: () => void): void {
    this.element(selector).addEventListener('click', handler);
  }
}

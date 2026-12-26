/** Chromium's event for "this site can be installed"; not part of the DOM typings. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<unknown>;
}

/** Holds on to the browser's install prompt until the player asks for it. */
export class InstallPrompt {
  private event: BeforeInstallPromptEvent | null = null;

  get available(): boolean {
    return this.event !== null;
  }

  listen(onAvailable: () => void): void {
    addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.event = event as BeforeInstallPromptEvent;
      onAvailable();
    });
  }

  /** Each prompt can be shown only once. */
  async show(): Promise<void> {
    const event = this.event;
    if (!event) return;
    this.event = null;
    await event.prompt();
    await event.userChoice;
  }
}

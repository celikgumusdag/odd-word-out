import type { AppContext } from '../app/context';
import styles from '../styles/screens/welcome.css?inline';
import template from '../templates/welcome.html?raw';
import { Screen } from './Screen';

export class WelcomeScreen extends Screen {
  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const logo = this.element('.welcome-logo');
    logo.addEventListener(
      'error',
      () => {
        const heading = document.createElement('h1');
        heading.textContent = 'Odd Word Out';
        logo.replaceWith(heading);
      },
      { once: true },
    );

    this.element('#version').textContent = `v${this.app.version}`;
    this.button('#install-app').hidden = !this.app.installPrompt.available;
    this.onClick('#install-app', () => void this.install());
    this.onClick('#start-playing', () => this.app.navigate('playerSelector'));
  }

  override onInstallPrompt(): void {
    this.button('#install-app').hidden = false;
  }

  private async install(): Promise<void> {
    const button = this.button('#install-app');
    const status = this.element('#install-status');
    button.hidden = true;
    try {
      await this.app.installPrompt.show();
    } catch (error) {
      console.error('App installation prompt failed.', error);
      status.textContent = 'The installation prompt could not be opened.';
    }
  }
}

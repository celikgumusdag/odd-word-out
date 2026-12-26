import type { AppContext } from '../app/context';
import { PLAYERS } from '../config/rules';
import styles from '../styles/screens/player-selector.css?inline';
import template from '../templates/player-selector.html?raw';
import { Screen } from './Screen';

export class PlayerSelectorScreen extends Screen {
  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    this.app.state.endRound();
    this.onClick('#decrease-players', () => this.changePlayers(-1));
    this.onClick('#increase-players', () => this.changePlayers(1));
    this.onClick('#start-round', () => {
      this.app.state.startRound();
      this.app.navigate('wordSelector');
    });
    this.onClick('#manage-word-bank', () => this.app.navigate('manageWordBank'));
    this.render();
  }

  private changePlayers(delta: number): void {
    this.app.state.playerCount += delta;
    this.render();
  }

  private render(): void {
    const { playerCount, bank } = this.app.state;
    this.element('#player-count').textContent = String(playerCount);
    this.button('#decrease-players').disabled = playerCount <= PLAYERS.min;
    this.button('#increase-players').disabled = playerCount >= PLAYERS.max;
    this.element('#empty-bank-message').hidden = bank.size > 0;
    this.button('#start-round').disabled = bank.size === 0;
  }
}

import type { AppContext } from '../app/context';
import { confirmOnSecondTap } from '../components/confirmOnSecondTap';
import { imposterKnowsToggle } from '../components/imposterKnowsToggle';
import { MAX_NAME_LENGTH, PLAYERS } from '../config/rules';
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
    imposterKnowsToggle(this.element('#imposter-knows'), this.app.state.settings);
    confirmOnSecondTap(this.button('#reset-scores'), this.timeouts, () => {
      this.app.state.players.resetScores();
      this.render();
    });
    this.onClick('#manage-word-bank', () => this.app.navigate('manageWordBank'));
    this.render();
  }

  private changePlayers(delta: number): void {
    this.app.state.players.count += delta;
    this.render();
  }

  private render(): void {
    const { players, bank } = this.app.state;
    this.element('#player-count').textContent = String(players.count);
    this.button('#decrease-players').disabled = players.count <= PLAYERS.min;
    this.button('#increase-players').disabled = players.count >= PLAYERS.max;
    this.element('#empty-bank-message').hidden = bank.size > 0;
    this.button('#start-round').disabled = bank.size === 0;
    this.button('#reset-scores').hidden = !players.hasScores;
    this.element('#player-names').replaceChildren(
      ...Array.from({ length: players.count }, (_, seat) => this.nameInput(seat)),
    );
  }

  private nameInput(seat: number): HTMLInputElement {
    const { players } = this.app.state;
    const input = document.createElement('input');
    input.type = 'text';
    input.autocomplete = 'off';
    input.maxLength = MAX_NAME_LENGTH;
    input.placeholder = `Player ${seat + 1}`;
    input.setAttribute('aria-label', `Name of player ${seat + 1}`);
    input.value = players.name(seat);
    input.addEventListener('input', () => players.rename(seat, input.value));
    return input;
  }
}

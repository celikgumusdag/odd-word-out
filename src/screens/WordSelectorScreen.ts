import type { AppContext } from '../app/context';
import { holdButton } from '../components/holdButton';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import { HOLD_TO_CANCEL_MS } from '../config/rules';
import styles from '../styles/screens/word-selector.css?inline';
import template from '../templates/word-selector.html?raw';
import { Screen } from './Screen';

/** "Pass the phone" screen shown before each player looks at their word. */
export class WordSelectorScreen extends Screen {
  override readonly isPrivate = true;

  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round } = this.app.state;
    const playerNumber = round.playerIndex + 1;
    this.element('#current-player').textContent = `Player ${playerNumber} of ${round.playerCount}`;
    this.element('#handoff-title').textContent =
      `Pass the phone to ${players.label(round.playerIndex)}`;
    unlockAfterDelay(this.button('#reveal-word'), this.timeouts);
    this.onClick('#reveal-word', () => this.app.navigate('wordReveal'));
    holdButton(this.button('#cancel-round'), this.timeouts, {
      durationMs: HOLD_TO_CANCEL_MS,
      idleLabel: 'Cancel Round',
      holdingLabel: (secondsLeft) => `Cancelling.. ${secondsLeft}`,
      onComplete: () => this.app.navigate('playerSelector'),
    });
  }
}

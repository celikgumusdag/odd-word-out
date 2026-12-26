import type { AppContext } from '../app/context';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import styles from '../styles/screens/result.css?inline';
import template from '../templates/result.html?raw';
import { Screen } from './Screen';

export class ResultScreen extends Screen {
  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { imposter, pair } = this.app.state.round;
    this.element('#imposter-player').textContent = `Player ${imposter + 1}`;
    this.element('#imposter-word').textContent = pair.incorrect;
    this.element('#correct-word').textContent = pair.correct;
    unlockAfterDelay(this.button('#play-again'), this.timeouts);
    this.onClick('#play-again', () => {
      this.app.state.startRound();
      this.app.navigate('wordSelector');
    });
    this.onClick('#change-player-count', () => this.app.navigate('playerSelector'));
  }
}

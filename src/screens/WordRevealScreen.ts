import type { AppContext } from '../app/context';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import styles from '../styles/screens/word-reveal.css?inline';
import template from '../templates/word-reveal.html?raw';
import { Screen } from './Screen';

export class WordRevealScreen extends Screen {
  override readonly isPrivate = true;

  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round } = this.app.state;
    this.element('#word-owner').textContent = `${players.label(round.playerIndex)}, your word is`;
    this.element('#secret-word').textContent = round.currentWord;
    unlockAfterDelay(this.button('#next-player'), this.timeouts);
    this.onClick('#next-player', () => {
      this.app.navigate(round.nextPlayer() ? 'wordSelector' : 'discussVote');
    });
  }
}

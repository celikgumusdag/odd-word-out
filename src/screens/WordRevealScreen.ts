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
    const player = players.label(round.playerIndex);
    this.element('#word-owner').textContent = round.tellsRole
      ? `${player}, you are the`
      : `${player}, your word is`;
    this.element('#imposter-role').hidden = !round.tellsRole;
    this.element('#secret-word').textContent = round.currentWord;
    unlockAfterDelay(this.button('#next-player'), this.timeouts);
    this.onClick('#next-player', () => {
      this.app.navigate(round.nextPlayer() ? 'wordSelector' : 'discussVote');
    });
  }
}

import type { AppContext } from '../app/context';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import styles from '../styles/screens/tie.css?inline';
import template from '../templates/tie.html?raw';
import { Screen } from './Screen';

const LARGE_NAMES_LIMIT = 6;

/** Shown when nobody has the most votes. Repeats until someone does. */
export class TieScreen extends Screen {
  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round } = this.app.state;
    const { leaders } = round.ballot;
    const list = this.element('#tied-players');
    list.classList.toggle('many', leaders.length > LARGE_NAMES_LIMIT);
    list.replaceChildren(
      ...leaders.map((seat) => {
        const name = document.createElement('span');
        name.textContent = players.label(seat);
        return name;
      }),
    );
    const votes = round.ballot.votesFor(leaders[0] ?? 0);
    this.element('#tied-votes').textContent = `${votes} ${votes === 1 ? 'vote' : 'votes'} each`;

    unlockAfterDelay(this.button('#vote-again'), this.timeouts);
    this.onClick('#vote-again', () => {
      round.voteAgain();
      this.app.navigate('vote');
    });
  }
}

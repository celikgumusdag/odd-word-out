import type { AppContext } from '../app/context';
import { createButton } from '../components/createButton';
import styles from '../styles/screens/vote.css?inline';
import template from '../templates/vote.html?raw';
import { Screen } from './Screen';

const ONE_COLUMN_LIMIT = 6;

/** One player's turn to vote. Shown again for every player. */
export class VoteScreen extends Screen {
  private choice: number | null = null;

  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round } = this.app.state;
    const { ballot } = round;
    this.element('#vote-progress').textContent =
      `${round.isRevote ? 'New vote,' : 'Vote'} ${ballot.voter + 1} of ${round.playerCount}`;
    this.element('#vote-title').textContent = `${players.label(ballot.voter)}, vote now`;

    const list = this.element('#suspects');
    const suspects = ballot.suspects.map((seat) => {
      const option = createButton(players.label(seat));
      option.setAttribute('aria-pressed', 'false');
      option.addEventListener('click', () => this.choose(seat, option));
      return option;
    });
    list.classList.toggle('two-columns', suspects.length > ONE_COLUMN_LIMIT);
    list.replaceChildren(...suspects);
    this.onClick('#confirm-vote', () => this.confirm());
  }

  private choose(seat: number, chosen: HTMLButtonElement): void {
    this.choice = seat;
    for (const option of this.elements('#suspects button')) {
      option.setAttribute('aria-pressed', String(option === chosen));
    }
    const confirm = this.button('#confirm-vote');
    confirm.textContent = 'Confirm vote';
    confirm.disabled = false;
  }

  private confirm(): void {
    if (this.choice === null) return;
    const { state } = this.app;
    state.vote(this.choice);
    const { ballot } = state.round;
    if (!ballot.complete) this.app.navigate('vote');
    else this.app.navigate(ballot.tied ? 'tie' : 'reveal');
  }
}

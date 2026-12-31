import type { AppContext } from '../app/context';
import { imposterKnowsToggle } from '../components/imposterKnowsToggle';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import { POINTS } from '../config/rules';
import styles from '../styles/screens/result.css?inline';
import template from '../templates/result.html?raw';
import { Screen } from './Screen';

export class ResultScreen extends Screen {
  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round, verdict } = this.app.state;
    const imposter = players.label(round.imposter);
    this.element('#result-title').textContent = verdict.caught
      ? `${imposter} was caught`
      : `${imposter} got away`;
    const note = this.element('#round-note');
    note.hidden = verdict.caught && !verdict.unanimous;
    note.textContent = verdict.caught
      ? `Everyone found the imposter: ${POINTS.everyoneCorrect} points each!`
      : `${POINTS.escaped} points for fooling the table!`;
    this.element('#correct-word').textContent = round.pair.correct;
    const label = this.element('#imposter-word-label');
    const word = this.element('#imposter-word');
    label.hidden = word.hidden = round.imposterKnows;
    if (!round.imposterKnows) {
      label.textContent = `${imposter}’s word`;
      word.textContent = round.pair.incorrect;
    }
    this.renderScores();

    imposterKnowsToggle(this.element('#imposter-knows'), this.app.state.settings);
    unlockAfterDelay(this.button('#play-again'), this.timeouts);
    this.onClick('#play-again', () => {
      this.app.state.startRound();
      this.app.navigate('wordSelector');
    });
    this.onClick('#change-players', () => this.app.navigate('playerSelector'));
  }

  /** Highest total first; equal totals stay in seat order. */
  private renderScores(): void {
    const { players, round, verdict } = this.app.state;
    const rows = round.ballot.votes
      .map((suspect, seat) => ({ seat, suspect, total: players.score(seat) }))
      .sort((a, b) => b.total - a.total)
      .map(({ seat, suspect, total }) => {
        const row = document.createElement('li');
        const points = verdict.points[seat] ?? 0;
        row.append(
          cell('strong', 'name', players.label(seat)),
          cell('span', 'voted', `Voted ${players.label(suspect)}`),
          cell('span', 'gain', points ? `+${points}` : ''),
          cell('strong', 'total', String(total)),
        );
        return row;
      });
    this.element('#scores').replaceChildren(...rows);
  }
}

function cell(tag: 'strong' | 'span', className: string, text: string): HTMLElement {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

import type { AppContext } from '../app/context';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import styles from '../styles/screens/reveal.css?inline';
import template from '../templates/reveal.html?raw';
import { Screen } from './Screen';

/** Turns the players' cards over step by step, with the accused in the last pair. */
export class RevealScreen extends Screen {
  private opened = 0;
  private cards: HTMLElement[] = [];

  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round, verdict } = this.app.state;
    const grid = this.element('#reveal-cards');
    grid.style.setProperty('--columns', String(columnsFor(round.playerCount)));
    this.cards = Array.from({ length: round.playerCount }, (_, seat) =>
      revealCard(players.label(seat), seat === verdict.accused),
    );
    grid.replaceChildren(...this.cards);

    const votes = `${round.ballot.votesFor(verdict.accused)} of ${round.playerCount} votes`;
    this.announce(
      `You chose ${players.label(verdict.accused)}`,
      `${votes}. Were you right?`,
      verdict.revealSteps[0]?.length === 1 ? 'Open the first card' : 'Open the first cards',
    );
    this.onClick('#open-cards', () => this.next());
  }

  private next(): void {
    const { players, round, verdict } = this.app.state;
    const step = verdict.revealSteps[this.opened];
    if (!step) {
      this.app.navigate('result');
      return;
    }
    for (const seat of step) this.open(seat, seat === round.imposter);
    this.opened++;

    const left = verdict.revealSteps.slice(this.opened);
    const names = (seats: readonly number[]) =>
      [...seats].sort((a, b) => a - b).map((seat) => players.label(seat));
    if (left.length === 0) {
      const imposter = players.label(round.imposter);
      this.announce(
        verdict.caught ? 'Imposter caught!' : 'The imposter got away!',
        verdict.caught
          ? `It was ${imposter}.`
          : `It was ${imposter}. ${players.label(verdict.accused)} is innocent.`,
        'Show the words',
      );
    } else if (left.length === 1) {
      this.announce(
        'Down to two',
        `${names(left[0] ?? []).join(' or ')}?`,
        'Open the last two cards',
      );
    } else {
      this.announce(
        step.length === 1 ? `${names(step)[0]} is innocent` : `${step.length} players are innocent`,
        `${left.flat().length} cards left.`,
        left[0]?.length === 1 ? 'Open another card' : 'Open more cards',
      );
    }
  }

  private announce(title: string, detail: string, action: string): void {
    this.element('#reveal-title').textContent = title;
    this.element('#reveal-detail').textContent = detail;
    const button = this.button('#open-cards');
    button.textContent = action;
    unlockAfterDelay(button, this.timeouts);
  }

  private open(seat: number, isImposter: boolean): void {
    const card = this.cards[seat];
    const role = card?.querySelector('.role');
    if (!card || !role) return;
    // Written only now, so the answer isn't in the page before the card turns.
    role.textContent = isImposter ? 'Imposter' : 'Innocent';
    card.classList.toggle('imposter', isImposter);
    card.classList.add('open');
  }
}

function columnsFor(playerCount: number): number {
  if (playerCount <= 8) return 2;
  return playerCount <= 15 ? 3 : 4;
}

function revealCard(label: string, accused: boolean): HTMLElement {
  const card = document.createElement('div');
  card.className = accused ? 'reveal-card accused' : 'reveal-card';
  card.append(side('closed', label, accused ? 'Accused' : ''), side('opened', label, ''));
  return card;
}

function side(name: 'closed' | 'opened', label: string, note: string): HTMLElement {
  const element = document.createElement('div');
  element.className = `side ${name}`;
  const title = document.createElement('strong');
  title.textContent = label;
  const text = document.createElement('span');
  text.className = name === 'opened' ? 'role' : 'tag';
  text.textContent = note;
  element.append(title, text);
  return element;
}

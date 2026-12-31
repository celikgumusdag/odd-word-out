import type { AppContext } from '../app/context';
import { unlockAfterDelay } from '../components/unlockAfterDelay';
import { REVEAL_DELAY_MS } from '../config/rules';
import styles from '../styles/screens/reveal.css?inline';
import template from '../templates/reveal.html?raw';
import { Screen } from './Screen';

/** Names the accused, then turns all the cards over at once. */
export class RevealScreen extends Screen {
  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    const { players, round, verdict } = this.app.state;
    const grid = this.element('#reveal-cards');
    const columns = columnsFor(round.playerCount);
    grid.style.setProperty('--columns', String(columns));
    grid.classList.toggle('two-columns', columns === 2);
    const cards = Array.from({ length: round.playerCount }, (_, seat) =>
      revealCard(players.label(seat), seat === verdict.accused),
    );
    grid.replaceChildren(...cards);

    const votes = `${round.ballot.votesFor(verdict.accused)} of ${round.playerCount} votes`;
    this.announce(`You chose ${players.label(verdict.accused)}`, `${votes}. Were you right?`);
    if (round.imposterKnows) this.button('#show-words').textContent = 'Show the word';
    this.onClick('#show-words', () => this.app.navigate('result'));
    this.timeouts.after(REVEAL_DELAY_MS, () => this.reveal(cards));
  }

  private reveal(cards: readonly HTMLElement[]): void {
    const { players, round, verdict } = this.app.state;
    for (const [seat, card] of cards.entries()) openCard(card, seat === round.imposter);

    const imposter = players.label(round.imposter);
    if (verdict.caught) this.announce('Imposter caught!', `It was ${imposter}.`);
    else {
      const accused = players.label(verdict.accused);
      this.announce('The imposter got away!', `It was ${imposter}. ${accused} is innocent.`);
    }
    const button = this.button('#show-words');
    button.classList.remove('waiting');
    unlockAfterDelay(button, this.timeouts);
  }

  private announce(title: string, detail: string): void {
    this.element('#reveal-title').textContent = title;
    this.element('#reveal-detail').textContent = detail;
  }
}

/** The role is written only now, so the answer isn't in the page before the card turns. */
function openCard(card: HTMLElement, isImposter: boolean): void {
  const role = card.querySelector('.role');
  if (role) role.textContent = isImposter ? 'Imposter' : 'Innocent';
  card.classList.toggle('imposter', isImposter);
  card.classList.add('open');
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

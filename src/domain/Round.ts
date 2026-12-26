import type { WordPair } from './WordPair';

/** One game: who the imposter is and whose turn it is to look at their word. */
export class Round {
  readonly pair: WordPair;
  readonly playerCount: number;
  /** Zero-based seat of the imposter. */
  readonly imposter: number;
  private turn = 0;

  constructor(pair: WordPair, playerCount: number, imposter: number) {
    this.pair = pair;
    this.playerCount = playerCount;
    this.imposter = imposter;
  }

  get playerIndex(): number {
    return this.turn;
  }

  get currentWord(): string {
    return this.turn === this.imposter ? this.pair.incorrect : this.pair.correct;
  }

  /** Moves to the next player. Returns false once everyone has seen their word. */
  nextPlayer(): boolean {
    this.turn++;
    return this.turn < this.playerCount;
  }
}

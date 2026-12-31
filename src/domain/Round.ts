import { Ballot } from './Ballot';
import type { WordPair } from './WordPair';

/** One game: who the imposter is and whose turn it is to look at their word. */
export class Round {
  readonly pair: WordPair;
  readonly playerCount: number;
  /** Zero-based seat of the imposter. */
  readonly imposter: number;
  /** True when the imposter is told their role instead of getting a word. */
  readonly imposterKnows: boolean;
  private currentBallot: Ballot;
  private ballotCount = 1;
  private turn = 0;

  constructor(pair: WordPair, playerCount: number, imposter: number, imposterKnows = false) {
    this.pair = pair;
    this.playerCount = playerCount;
    this.imposter = imposter;
    this.imposterKnows = imposterKnows;
    this.currentBallot = new Ballot(playerCount);
  }

  get ballot(): Ballot {
    return this.currentBallot;
  }

  /** True once a tie has sent everyone back to vote again. */
  get isRevote(): boolean {
    return this.ballotCount > 1;
  }

  /** Throws the votes away, so everyone can vote again. */
  voteAgain(): void {
    this.currentBallot = new Ballot(this.playerCount);
    this.ballotCount++;
  }

  get playerIndex(): number {
    return this.turn;
  }

  /** What the current player finds on their card; null for an imposter who is told their role. */
  get currentWord(): string | null {
    if (this.imposterKnows && this.turn === this.imposter) return null;
    return this.turn === this.imposter ? this.pair.incorrect : this.pair.correct;
  }

  /** Moves to the next player. Returns false once everyone has seen their word. */
  nextPlayer(): boolean {
    this.turn++;
    return this.turn < this.playerCount;
  }
}

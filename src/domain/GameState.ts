import { PLAYERS } from '../config/rules';
import type { RandomIndex } from '../services/random';
import type { Storage } from '../services/Storage';
import { RecentPairs } from './RecentPairs';
import { Round } from './Round';
import { WordBank } from './WordBank';

/** Everything the screens share: the word bank, the table size and the round in play. */
export class GameState {
  readonly bank: WordBank;
  private readonly recent: RecentPairs;
  private readonly randomIndex: RandomIndex;
  private players: number = PLAYERS.default;
  private activeRound: Round | null = null;

  constructor(storage: Storage, randomIndex: RandomIndex) {
    this.bank = new WordBank(storage);
    this.recent = new RecentPairs(storage);
    this.randomIndex = randomIndex;
  }

  get playerCount(): number {
    return this.players;
  }

  set playerCount(count: number) {
    this.players = Math.min(PLAYERS.max, Math.max(PLAYERS.min, count));
  }

  /** The round in play. Screens that need one are only reachable after `startRound`. */
  get round(): Round {
    if (!this.activeRound) throw new Error('No round has been started.');
    return this.activeRound;
  }

  startRound(): Round {
    const pool = this.recent.filter(this.bank.pairs);
    const pair = pool[pool.length ? this.randomIndex(pool.length) : 0];
    if (!pair) throw new Error('Add at least one word pair before starting a round.');
    this.recent.add(pair);
    this.activeRound = new Round(pair, this.playerCount, this.randomIndex(this.playerCount));
    return this.activeRound;
  }

  endRound(): void {
    this.activeRound = null;
  }
}

import type { RandomIndex } from '../services/random';
import type { Storage } from '../services/Storage';
import { Players } from './Players';
import { RecentPairs } from './RecentPairs';
import { Round } from './Round';
import { Settings } from './Settings';
import { decide, type Verdict } from './Verdict';
import { WordBank } from './WordBank';

/** Everything the screens share: the word bank, the players, the settings and the round in play. */
export class GameState {
  readonly bank: WordBank;
  readonly players: Players;
  readonly settings: Settings;
  private readonly recent: RecentPairs;
  private readonly randomIndex: RandomIndex;
  private activeRound: Round | null = null;
  private activeVerdict: Verdict | null = null;

  constructor(storage: Storage, randomIndex: RandomIndex) {
    this.bank = new WordBank(storage, randomIndex);
    this.players = new Players(storage);
    this.settings = new Settings(storage);
    this.recent = new RecentPairs(storage);
    this.randomIndex = randomIndex;
  }

  /** The round in play. Screens that need one are only reachable after `startRound`. */
  get round(): Round {
    if (!this.activeRound) throw new Error('No round has been started.');
    return this.activeRound;
  }

  /** How the round ended. Only available once everyone has voted. */
  get verdict(): Verdict {
    if (!this.activeVerdict) throw new Error('The vote is not finished.');
    return this.activeVerdict;
  }

  startRound(): Round {
    const pool = this.recent.filter(this.bank.pairs);
    const pair = pool[pool.length ? this.randomIndex(pool.length) : 0];
    if (!pair) throw new Error('Add at least one word pair before starting a round.');
    this.recent.add(pair);
    const { count } = this.players;
    this.activeVerdict = null;
    this.activeRound = new Round(pair, count, this.randomIndex(count), this.settings.imposterKnows);
    return this.activeRound;
  }

  /**
   * Casts the current voter's vote. The last one settles the round and hands
   * out the points, unless it is a tie: then `round.voteAgain()` comes first.
   */
  vote(suspect: number): void {
    const { ballot, imposter } = this.round;
    ballot.vote(suspect);
    if (!ballot.complete || ballot.tied) return;
    this.activeVerdict = decide(ballot, imposter);
    this.players.addPoints(this.activeVerdict.points);
  }

  endRound(): void {
    this.activeRound = null;
    this.activeVerdict = null;
  }
}

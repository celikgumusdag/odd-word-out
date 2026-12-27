import { POINTS } from '../config/rules';
import type { Ballot } from './Ballot';

/** How a round ended. */
export interface Verdict {
  /** The player with the most votes. */
  readonly accused: number;
  readonly caught: boolean;
  readonly unanimous: boolean;
  /** Points won this round, by seat. */
  readonly points: readonly number[];
}

export function decide(ballot: Ballot, imposter: number): Verdict {
  const { leaders, votes } = ballot;
  const [accused] = leaders;
  if (accused === undefined || leaders.length > 1) throw new Error('A tie needs another vote.');
  const found = votes.map((suspect) => suspect === imposter);
  const unanimous = found.every((correct, seat) => correct || seat === imposter);
  const caught = accused === imposter;
  const reward = unanimous ? POINTS.everyoneCorrect : POINTS.correctVote;
  return {
    accused,
    caught,
    unanimous,
    points: found.map((correct, seat) => {
      if (seat === imposter) return caught ? 0 : POINTS.escaped;
      return correct ? reward : 0;
    }),
  };
}

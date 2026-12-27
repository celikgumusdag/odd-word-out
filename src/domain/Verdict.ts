import { POINTS } from '../config/rules';
import type { RandomIndex } from '../services/random';
import type { Ballot } from './Ballot';

/** How a round ended. */
export interface Verdict {
  /** The player with the most votes. */
  readonly accused: number;
  readonly caught: boolean;
  readonly unanimous: boolean;
  /** Points won this round, by seat. */
  readonly points: readonly number[];
  /** Seats whose cards open together. The accused is always in the last group of two. */
  readonly revealSteps: readonly (readonly number[])[];
}

export function decide(ballot: Ballot, imposter: number, randomIndex: RandomIndex): Verdict {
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
    revealSteps: revealSteps(votes.length, imposter, accused, randomIndex),
  };
}

/** At most three steps, however many players there are. */
function revealSteps(
  playerCount: number,
  imposter: number,
  accused: number,
  randomIndex: RandomIndex,
): number[][] {
  const innocent: number[] = [];
  for (let seat = 0; seat < playerCount; seat++) {
    if (seat !== imposter && seat !== accused)
      innocent.splice(randomIndex(innocent.length + 1), 0, seat);
  }
  const rival = accused === imposter ? innocent.splice(0, 1) : [imposter];
  const half = Math.ceil(innocent.length / 2);
  return [innocent.slice(0, half), innocent.slice(half), [accused, ...rival]].filter(
    (step) => step.length > 0,
  );
}

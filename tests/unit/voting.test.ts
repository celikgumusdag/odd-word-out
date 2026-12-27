import { describe, expect, it } from 'vitest';
import { Ballot } from '../../src/domain/Ballot';
import { GameState } from '../../src/domain/GameState';
import { Players } from '../../src/domain/Players';
import { decide } from '../../src/domain/Verdict';
import { MemoryStorage } from './fakes';

const first = () => 0;

function ballotOf(...votes: number[]): Ballot {
  const ballot = new Ballot(votes.length);
  for (const suspect of votes) ballot.vote(suspect);
  return ballot;
}

describe('Ballot', () => {
  it('lets players vote in turn, but never for themselves', () => {
    const ballot = new Ballot(3);
    expect(ballot.suspects).toEqual([1, 2]);
    expect(() => ballot.vote(0)).toThrow('other players');
    ballot.vote(2);
    expect(ballot.voter).toBe(1);
    expect(ballot.suspects).toEqual([0, 2]);
    ballot.vote(2);
    ballot.vote(0);
    expect(ballot.complete).toBe(true);
    expect(() => ballot.vote(0)).toThrow('already voted');
  });
});

describe('decide', () => {
  it('gives one point to each correct voter', () => {
    const verdict = decide(ballotOf(3, 3, 1, 0), 3, first);
    expect(verdict.points).toEqual([1, 1, 0, 0]);
    expect(verdict.unanimous).toBe(false);
  });

  it('gives five points each when everyone but the imposter is correct', () => {
    const verdict = decide(ballotOf(3, 3, 3, 0), 3, first);
    expect(verdict.points).toEqual([5, 5, 5, 0]);
    expect(verdict).toMatchObject({ accused: 3, caught: true, unanimous: true });
  });

  it('gives the imposter three points for getting away, next to any correct votes', () => {
    const verdict = decide(ballotOf(1, 3, 1, 1), 3, first);
    expect(verdict.points).toEqual([0, 1, 0, 3]);
    expect(verdict).toMatchObject({ accused: 1, caught: false });
  });

  it('refuses to settle a tie', () => {
    const ballot = ballotOf(3, 3, 0, 0);
    expect(ballot.tied).toBe(true);
    expect(() => decide(ballot, 3, first)).toThrow('another vote');
  });

  it('opens every card once and keeps the imposter for the last two', () => {
    for (let count = 3; count <= 20; count++) {
      for (const imposter of [0, 1, count - 1]) {
        const votes = Array.from({ length: count }, (_, seat) => (seat === 1 ? 0 : 1));
        const { accused, revealSteps } = decide(ballotOf(...votes), imposter, first);
        expect(revealSteps.flat().sort((a, b) => a - b)).toEqual(votes.map((_, seat) => seat));
        expect(revealSteps.length).toBeLessThanOrEqual(3);
        expect(revealSteps.at(-1)).toHaveLength(2);
        expect(revealSteps.at(-1)).toEqual(expect.arrayContaining([accused, imposter]));
      }
    }
  });
});

describe('Players', () => {
  it('uses numbers for players without a name and keeps labels apart', () => {
    const players = new Players(new MemoryStorage());
    players.rename(1, '  Ada ');
    players.rename(2, 'ada');
    expect([0, 1, 2].map((seat) => players.label(seat))).toEqual([
      'Player 1',
      'Ada (2)',
      'ada (3)',
    ]);
  });

  it('remembers the table and survives broken storage', () => {
    const storage = new MemoryStorage();
    const players = new Players(storage);
    players.count = 6;
    players.rename(0, 'Ada');
    players.addPoints([5, 1]);
    const again = new Players(storage);
    expect([again.count, again.name(0), again.score(0), again.score(1)]).toEqual([6, 'Ada', 5, 1]);
    again.resetScores();
    expect(again.hasScores).toBe(false);

    storage.write('oww-players', { count: 'x', names: 4, scores: ['a'] });
    expect(new Players(storage)).toMatchObject({ count: 4, hasScores: false });
  });
});

describe('GameState voting', () => {
  it('adds the points once, after the last vote', () => {
    const state = new GameState(new MemoryStorage(), first);
    state.startRound(); // the imposter is player 1
    expect(() => state.verdict).toThrow('not finished');
    state.vote(1);
    state.vote(0);
    state.vote(0);
    expect(state.players.hasScores).toBe(false);
    state.vote(0);
    expect([0, 1, 2, 3].map((seat) => state.players.score(seat))).toEqual([0, 5, 5, 5]);
  });

  it('asks for new votes after a tie and only counts the last ones', () => {
    const state = new GameState(new MemoryStorage(), first);
    const round = state.startRound(); // the imposter is player 1
    for (const suspect of [1, 0, 0, 1]) state.vote(suspect);
    expect(round.ballot.tied).toBe(true);
    expect(() => state.verdict).toThrow('not finished');
    expect(state.players.hasScores).toBe(false);

    round.voteAgain();
    expect([round.ballot.voter, round.isRevote]).toEqual([0, true]);
    for (const suspect of [1, 0, 0, 0]) state.vote(suspect);
    expect(state.verdict.accused).toBe(0);
    expect([0, 1, 2, 3].map((seat) => state.players.score(seat))).toEqual([0, 5, 5, 5]);
  });
});

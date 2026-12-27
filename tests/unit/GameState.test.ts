import { describe, expect, it } from 'vitest';
import { WORDS_EDITION } from '../../src/config/defaultWords';
import { GameState } from '../../src/domain/GameState';
import { pairKey } from '../../src/domain/WordPair';
import { MemoryStorage } from './fakes';

const first = () => 0;

describe('GameState', () => {
  it('starts with the built-in bank and four players', () => {
    const state = new GameState(new MemoryStorage(), first);
    expect(state.bank.size).toBe(250);
    expect(state.players.count).toBe(4);
  });

  it('keeps the player count between 3 and 20', () => {
    const state = new GameState(new MemoryStorage(), first);
    state.players.count = 1;
    expect(state.players.count).toBe(3);
    state.players.count = 99;
    expect(state.players.count).toBe(20);
  });

  it('gives only the imposter the other word', () => {
    const state = new GameState(new MemoryStorage(), (length) => length - 1);
    const round = state.startRound();
    const words: string[] = [];
    do words.push(round.currentWord);
    while (round.nextPlayer());
    expect(words).toEqual([
      round.pair.correct,
      round.pair.correct,
      round.pair.correct,
      round.pair.incorrect,
    ]);
  });

  it('can give either word of a pair to the imposter', () => {
    const deal = (swap: number) => {
      const state = new GameState(new MemoryStorage(), (length) => (length === 2 ? swap : 0));
      state.bank.replace([{ correct: 'Tea', incorrect: 'Mate' }]);
      return state.startRound().pair;
    };
    expect(deal(0)).toEqual({ correct: 'Tea', incorrect: 'Mate' });
    expect(deal(1)).toEqual({ correct: 'Mate', incorrect: 'Tea' });
  });

  it('goes through three quarters of the bank before a pair comes back', () => {
    const state = new GameState(new MemoryStorage(), first);
    const keys = Array.from({ length: 151 }, () => pairKey(state.startRound().pair));
    expect(new Set(keys).size).toBe(151);
  });

  it('can still draw from a bank with a single pair', () => {
    const state = new GameState(new MemoryStorage(), first);
    state.bank.replace([{ correct: 'Tea', incorrect: 'Mate' }]);
    state.startRound();
    expect(state.startRound().pair.correct).toBe('Tea');
  });

  it('refuses to start a round with an empty bank', () => {
    const state = new GameState(new MemoryStorage(), first);
    state.bank.replace([]);
    expect(() => state.startRound()).toThrow('Add at least one word pair');
  });

  it('drops broken pairs found in storage and trims the rest', () => {
    const storage = new MemoryStorage();
    storage.write('oww-bank-edition', WORDS_EDITION);
    storage.write('oww-bank', [{ correct: ' Tea ', incorrect: 'Mate' }, { correct: 'x' }, null]);
    const state = new GameState(storage, first);
    expect(state.bank.pairs).toEqual([{ correct: 'Tea', incorrect: 'Mate' }]);
  });
});

import { describe, expect, it } from 'vitest';
import { GameState } from '../../src/domain/GameState';
import { pairKey } from '../../src/domain/WordPair';
import { MemoryStorage } from './fakes';

const first = () => 0;

describe('GameState', () => {
  it('starts with the built-in bank and four players', () => {
    const state = new GameState(new MemoryStorage(), first);
    expect(state.bank.size).toBe(50);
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

  it('tells only the imposter their role, next to their word', () => {
    const storage = new MemoryStorage();
    const state = new GameState(storage, (length) => length - 1);
    expect(state.settings.imposterKnows).toBe(false);
    state.settings.imposterKnows = true;
    const round = state.startRound();
    const words: string[] = [];
    const told: boolean[] = [];
    do {
      words.push(round.currentWord);
      told.push(round.tellsRole);
    } while (round.nextPlayer());
    const { correct, incorrect } = round.pair;
    expect(words).toEqual([correct, correct, correct, incorrect]);
    expect(told).toEqual([false, false, false, true]);

    state.settings.imposterKnows = false;
    expect(round.imposterKnows).toBe(true);
    expect(state.startRound().imposterKnows).toBe(false);
  });

  it('remembers whether the imposter may know their role', () => {
    const storage = new MemoryStorage();
    new GameState(storage, first).settings.imposterKnows = true;
    expect(new GameState(storage, first).settings.imposterKnows).toBe(true);
  });

  it('goes through three quarters of the bank before a pair comes back', () => {
    const state = new GameState(new MemoryStorage(), first);
    const keys = Array.from({ length: 38 }, () => pairKey(state.startRound().pair));
    expect(new Set(keys).size).toBe(38);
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
    storage.write('oww-bank-edition', 6);
    storage.write('oww-bank', [{ correct: ' Tea ', incorrect: 'Mate' }, { correct: 'x' }, null]);
    const state = new GameState(storage, first);
    expect(state.bank.pairs).toEqual([{ correct: 'Tea', incorrect: 'Mate' }]);
  });
});

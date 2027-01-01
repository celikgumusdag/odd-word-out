import { describe, expect, it } from 'vitest';
import { allWords } from '../../src/config/defaultWords';
import { WordBank } from '../../src/domain/WordBank';
import { isValidPair, pairKey, swapWords } from '../../src/domain/WordPair';
import { MemoryStorage } from './fakes';

const first = () => 0;
const last = (length: number) => length - 1;
const mine = { correct: 'Kiwi', incorrect: 'Mango' };

describe('built-in words', () => {
  it('are 250 valid pairs, short enough for the card and never the same pair twice', () => {
    const words = allWords();
    expect(words).toHaveLength(250);
    expect(words.every(isValidPair)).toBe(true);
    expect(new Set(words.map(pairKey)).size).toBe(250);
    const all = words.flatMap((pair) => [pair.correct, pair.incorrect]);
    expect(all.filter((word) => word.length > 16)).toEqual([]);
  });
});

describe('WordBank', () => {
  it('starts with 50 random built-in pairs and remembers them', () => {
    const storage = new MemoryStorage();
    const { pairs } = new WordBank(storage, last);
    expect(new Set(pairs.map(pairKey)).size).toBe(50);
    expect(new WordBank(storage, first).pairs).toEqual(pairs);
  });

  it('draws 50 pairs that are not in the bank yet', () => {
    const bank = new WordBank(new MemoryStorage(), first);
    const current = new Set(bank.pairs.map(pairKey));
    const drawn = bank.randomPairs();
    expect(drawn).toHaveLength(50);
    expect(drawn.filter((pair) => current.has(pairKey(pair)))).toEqual([]);
  });

  it('lets chance decide which word is the imposter’s', () => {
    const [pair] = allWords();
    const draw = (swap: number) => {
      const bank = new WordBank(new MemoryStorage(), (length) => (length === 2 ? swap : 0));
      return bank.pairs[0];
    };
    expect(draw(0)).toEqual(pair);
    expect(draw(1)).toEqual(pair && swapWords(pair));
  });

  it('replaces the Turkish pairs of 1.8 with English ones, keeping the player’s own pairs', () => {
    const storage = new MemoryStorage();
    storage.write('oww-bank', [
      mine,
      { correct: 'Çay', incorrect: 'Kahve' },
      { correct: 'İstanbul', incorrect: 'Atina' },
    ]);
    storage.write('oww-bank-edition', 5);
    const bank = new WordBank(storage, first);
    expect(bank.size).toBe(50);
    expect(bank.pairs[0]).toEqual(mine);
    const builtIn = new Set(allWords().map(pairKey));
    expect(bank.pairs.slice(1).every((pair) => builtIn.has(pairKey(pair)))).toBe(true);

    bank.replace([mine]);
    expect(new WordBank(storage, first).pairs).toEqual([mine]);
  });

  it('leaves an English selection from before 1.8 as it was', () => {
    const storage = new MemoryStorage();
    const saved = [mine, { correct: 'Tea', incorrect: 'Coffee' }];
    storage.write('oww-bank', saved);
    storage.write('oww-bank-edition', 4);
    expect(new WordBank(storage, first).pairs).toEqual(saved);
  });

  it('stays empty when its owner emptied it', () => {
    const storage = new MemoryStorage();
    storage.write('oww-bank', []);
    expect(new WordBank(storage, first).size).toBe(0);
  });
});

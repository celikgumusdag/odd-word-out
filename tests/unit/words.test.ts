import { describe, expect, it } from 'vitest';
import { defaultWords, secondEditionWords } from '../../src/config/defaultWords';
import { WordBank } from '../../src/domain/WordBank';
import { isValidPair, pairKey, swapWords } from '../../src/domain/WordPair';
import { MemoryStorage } from './fakes';

const mine = { correct: 'Kiwi', incorrect: 'Mango' };

describe('built-in words', () => {
  it('are valid, short enough for the card and never the same pair twice', () => {
    const words = defaultWords();
    expect(words.every(isValidPair)).toBe(true);
    const keys = words.map((pair) => [pairKey(pair), pairKey(swapWords(pair))].sort()[0]);
    expect(keys.filter((key, index) => keys.indexOf(key) !== index)).toEqual([]);
    const all = words.flatMap((pair) => [pair.correct, pair.incorrect]);
    expect(all.filter((word) => word.length > 16)).toEqual([]);
  });
});

describe('a word bank saved before the new words', () => {
  it('gets them once, keeping its own pairs and earlier deletions', () => {
    const storage = new MemoryStorage();
    storage.write('oww-bank', [mine, { correct: 'Sparkler', incorrect: 'Fireworks' }]);
    const bank = new WordBank(storage);
    expect(bank.pairs[0]).toEqual(mine);
    expect(bank.size).toBe(secondEditionWords().length + 1);
    expect(bank.pairs.some((pair) => pair.correct === 'Banana')).toBe(false);

    bank.replace([mine]);
    expect(new WordBank(storage).pairs).toEqual([mine]);
  });

  it('stays empty when its owner emptied it', () => {
    const storage = new MemoryStorage();
    storage.write('oww-bank', []);
    expect(new WordBank(storage).size).toBe(0);
  });
});

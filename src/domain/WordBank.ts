import { allWords } from '../config/defaultWords';
import { RETIRED_PAIR_KEYS } from '../config/retiredWords';
import { BANK_SIZE } from '../config/rules';
import type { RandomIndex } from '../services/random';
import type { Storage } from '../services/Storage';
import { cleanPair, isValidPair, pairKey, swapWords, type WordPair } from './WordPair';

const STORAGE_KEY = 'oww-bank';
const EDITION_KEY = 'oww-bank-edition';
/** Banks of edition 5 hold Turkish built-in pairs; those before 4 hold every built-in pair. */
const EDITION = 6;
/** Already a selection of the current pairs, so these banks stay as they are. */
const CURRENT_EDITIONS: readonly unknown[] = [4, EDITION];

/** The word pairs rounds are drawn from. */
export class WordBank {
  private readonly storage: Storage;
  private readonly randomIndex: RandomIndex;
  private items: WordPair[] = [];

  constructor(storage: Storage, randomIndex: RandomIndex) {
    this.storage = storage;
    this.randomIndex = randomIndex;
    const saved = storage.read(STORAGE_KEY);
    if (!Array.isArray(saved)) {
      this.replace(this.randomPairs());
      return;
    }
    this.items = saved.filter(isValidPair).map(cleanPair);
    if (!CURRENT_EDITIONS.includes(storage.read(EDITION_KEY))) this.renewBuiltIns();
  }

  get pairs(): readonly WordPair[] {
    return this.items;
  }

  get size(): number {
    return this.items.length;
  }

  /** Swaps in new content. Returns false when it couldn't be saved for next time. */
  replace(pairs: readonly WordPair[]): boolean {
    this.items = [...pairs];
    const saved = this.storage.write(STORAGE_KEY, this.items);
    if (saved) this.storage.write(EDITION_KEY, EDITION);
    return saved;
  }

  /**
   * Built-in pairs that aren't in the bank now. Chance also decides which word of
   * each pair is the imposter's, so knowing a pair gives nothing away.
   */
  randomPairs(count: number = BANK_SIZE): WordPair[] {
    const current = new Set(this.items.map(pairKey));
    const pool = allWords().filter((pair) => !current.has(pairKey(pair)));
    const drawn: WordPair[] = [];
    while (drawn.length < count && pool.length > 0) {
      const [pair] = pool.splice(this.randomIndex(pool.length), 1);
      if (pair) drawn.push(this.randomIndex(2) === 1 ? swapWords(pair) : pair);
    }
    return drawn;
  }

  /** Keeps the player's own pairs and fills up with built-in ones. An emptied bank stays empty. */
  private renewBuiltIns(): void {
    if (this.items.length > 0) {
      const builtIn = new Set([...allWords().map(pairKey), ...RETIRED_PAIR_KEYS]);
      this.items = this.items.filter((pair) => !builtIn.has(pairKey(pair)));
      this.items.push(...this.randomPairs(BANK_SIZE - this.items.length));
    }
    this.replace(this.items);
  }
}

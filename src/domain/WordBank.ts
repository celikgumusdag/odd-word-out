import { defaultWords, WORDS_EDITION, wordsAddedAfter } from '../config/defaultWords';
import type { Storage } from '../services/Storage';
import { cleanPair, isValidPair, pairKey, swapWords, type WordPair } from './WordPair';

const STORAGE_KEY = 'oww-bank';
const EDITION_KEY = 'oww-bank-edition';

/** The word pairs rounds are drawn from. */
export class WordBank {
  private readonly storage: Storage;
  private items: WordPair[];

  constructor(storage: Storage) {
    this.storage = storage;
    const saved = storage.read(STORAGE_KEY);
    this.items = Array.isArray(saved) ? saved.filter(isValidPair).map(cleanPair) : defaultWords();
    if (!Array.isArray(saved)) return;
    // The first edition didn't store its number.
    const edition = storage.read(EDITION_KEY);
    this.addWordsAfter(typeof edition === 'number' ? edition : 1);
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
    if (saved) this.storage.write(EDITION_KEY, WORDS_EDITION);
    return saved;
  }

  /** Runs once for a bank saved before the newest pairs existed. An emptied bank stays empty. */
  private addWordsAfter(edition: number): void {
    if (edition >= WORDS_EDITION) return;
    const known = new Set(this.items.flatMap((pair) => [pairKey(pair), pairKey(swapWords(pair))]));
    const added = this.items.length
      ? wordsAddedAfter(edition).filter((pair) => !known.has(pairKey(pair)))
      : [];
    this.replace([...this.items, ...added]);
  }
}

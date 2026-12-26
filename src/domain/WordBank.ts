import { defaultWords } from '../config/defaultWords';
import type { Storage } from '../services/Storage';
import { cleanPair, isValidPair, type WordPair } from './WordPair';

const STORAGE_KEY = 'oww-bank';

/** The word pairs rounds are drawn from. */
export class WordBank {
  private readonly storage: Storage;
  private items: WordPair[];

  constructor(storage: Storage) {
    this.storage = storage;
    const saved = storage.read(STORAGE_KEY);
    this.items = Array.isArray(saved) ? saved.filter(isValidPair).map(cleanPair) : defaultWords();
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
    return this.storage.write(STORAGE_KEY, this.items);
  }
}

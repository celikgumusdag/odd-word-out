import { RECENT_PAIRS } from '../config/rules';
import type { Storage } from '../services/Storage';
import { pairKey, type WordPair } from './WordPair';

const STORAGE_KEY = 'oww-recent';

/** Remembers the latest pairs, so they don't come up again right away. */
export class RecentPairs {
  private readonly storage: Storage;
  private keys: string[];

  constructor(storage: Storage) {
    this.storage = storage;
    const saved = storage.read(STORAGE_KEY);
    this.keys = Array.isArray(saved) ? saved : [];
  }

  /** The pairs that may be drawn. Never empty when `pairs` isn't. */
  filter(pairs: readonly WordPair[]): readonly WordPair[] {
    const keep = Math.min(RECENT_PAIRS.limit, Math.floor(pairs.length * RECENT_PAIRS.share));
    const blocked = new Set(keep > 0 ? this.keys.slice(-keep) : []);
    const fresh = pairs.filter((pair) => !blocked.has(pairKey(pair)));
    return fresh.length ? fresh : pairs;
  }

  add(pair: WordPair): void {
    this.keys = [...this.keys, pairKey(pair)].slice(-RECENT_PAIRS.limit);
    this.storage.write(STORAGE_KEY, this.keys);
  }
}

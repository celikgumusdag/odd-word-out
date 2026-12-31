import type { Storage } from '../services/Storage';

const STORAGE_KEY = 'oww-settings';

/** How the group likes to play. Applies from the next round on. */
export class Settings {
  private readonly storage: Storage;
  private tellImposter: boolean;

  constructor(storage: Storage) {
    this.storage = storage;
    const saved = (storage.read(STORAGE_KEY) ?? {}) as Record<string, unknown>;
    this.tellImposter = saved.imposterKnows === true;
  }

  /** True when the imposter is told their role instead of getting a word. */
  get imposterKnows(): boolean {
    return this.tellImposter;
  }

  set imposterKnows(value: boolean) {
    this.tellImposter = value;
    this.storage.write(STORAGE_KEY, { imposterKnows: value });
  }
}

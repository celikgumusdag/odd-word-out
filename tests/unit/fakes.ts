import type { Storage } from '../../src/services/Storage';

export class MemoryStorage implements Storage {
  readonly data = new Map<string, unknown>();

  read(key: string): unknown {
    return this.data.get(key) ?? null;
  }

  write(key: string, value: unknown): boolean {
    this.data.set(key, structuredClone(value));
    return true;
  }
}

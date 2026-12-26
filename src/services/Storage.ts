export interface Storage {
  read(key: string): unknown;
  /** Returns false when the browser refuses to keep the value. */
  write(key: string, value: unknown): boolean;
}

export class BrowserStorage implements Storage {
  read(key: string): unknown {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null');
    } catch {
      return null;
    }
  }

  write(key: string, value: unknown): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
}

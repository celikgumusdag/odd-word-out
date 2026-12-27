import { MAX_NAME_LENGTH, PLAYERS } from '../config/rules';
import type { Storage } from '../services/Storage';

const STORAGE_KEY = 'oww-players';

/** The people around the table: how many, their optional names and their scores. */
export class Players {
  private readonly storage: Storage;
  private size: number = PLAYERS.default;
  /** One entry per possible seat, so changing the player count loses nothing. */
  private readonly names: string[];
  private scores: number[];

  constructor(storage: Storage) {
    this.storage = storage;
    const saved = (storage.read(STORAGE_KEY) ?? {}) as Record<string, unknown>;
    const names = Array.isArray(saved.names) ? saved.names : [];
    const scores = Array.isArray(saved.scores) ? saved.scores : [];
    const seats = Array.from({ length: PLAYERS.max }, (_, seat) => seat);
    this.names = seats.map((seat) => cleanName(names[seat]));
    this.scores = seats.map((seat) => (Number.isInteger(scores[seat]) ? scores[seat] : 0));
    if (Number.isInteger(saved.count)) this.size = clampCount(saved.count as number);
  }

  get count(): number {
    return this.size;
  }

  set count(count: number) {
    this.size = clampCount(count);
    this.save();
  }

  /** The name as typed; empty when the player didn't enter one. */
  name(seat: number): string {
    return this.names[seat] ?? '';
  }

  rename(seat: number, name: string): void {
    this.names[seat] = cleanName(name);
    this.save();
  }

  /** What to call a player on screen. Always different for every player. */
  label(seat: number): string {
    const label = this.plainLabel(seat);
    for (let other = 0; other < this.size; other++) {
      if (other !== seat && this.plainLabel(other).toLowerCase() === label.toLowerCase()) {
        return `${label} (${seat + 1})`;
      }
    }
    return label;
  }

  score(seat: number): number {
    return this.scores[seat] ?? 0;
  }

  get hasScores(): boolean {
    return this.scores.some((score) => score > 0);
  }

  addPoints(points: readonly number[]): void {
    this.scores = this.scores.map((score, seat) => score + (points[seat] ?? 0));
    this.save();
  }

  resetScores(): void {
    this.scores = this.scores.map(() => 0);
    this.save();
  }

  private plainLabel(seat: number): string {
    return this.name(seat) || `Player ${seat + 1}`;
  }

  private save(): void {
    this.storage.write(STORAGE_KEY, { count: this.size, names: this.names, scores: this.scores });
  }
}

function cleanName(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, MAX_NAME_LENGTH).trim() : '';
}

function clampCount(count: number): number {
  return Math.min(PLAYERS.max, Math.max(PLAYERS.min, count));
}

/**
 * The discussion clock. It works from timestamps rather than counting ticks, so
 * it stays right when the browser throttles timers in the background.
 */
export class CountdownTimer {
  private total: number;
  private left: number;
  private endTime = 0;
  private readonly now: () => number;

  constructor(seconds: number, now: () => number = () => Date.now()) {
    this.total = seconds;
    this.left = seconds;
    this.now = now;
  }

  get secondsLeft(): number {
    return this.left;
  }

  get running(): boolean {
    return this.endTime !== 0;
  }

  /** Changes the length and rewinds. */
  reset(seconds: number): void {
    this.pause();
    this.total = seconds;
    this.left = seconds;
  }

  /** Starts, resumes or, after time ran out, restarts. */
  start(): void {
    if (!this.left) this.left = this.total;
    this.endTime = this.now() + this.left * 1000;
  }

  pause(): void {
    this.endTime = 0;
  }

  /** Catches up with the clock. Returns true when the number of seconds changed. */
  update(): boolean {
    const remaining = Math.max(0, Math.ceil((this.endTime - this.now()) / 1000));
    if (remaining === this.left) return false;
    this.left = remaining;
    return true;
  }
}

export function formatSeconds(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

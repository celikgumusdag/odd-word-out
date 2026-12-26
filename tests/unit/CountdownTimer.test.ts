import { describe, expect, it } from 'vitest';
import { CountdownTimer, formatSeconds } from '../../src/domain/CountdownTimer';

describe('CountdownTimer', () => {
  it('counts down from timestamps, pauses, resumes and restarts', () => {
    let time = 0;
    const timer = new CountdownTimer(60, () => time);
    timer.start();
    time = 10_000;
    expect(timer.update()).toBe(true);
    expect(timer.secondsLeft).toBe(50);
    expect(timer.update()).toBe(false);

    timer.pause();
    time = 100_000;
    timer.start();
    time = 200_000;
    timer.update();
    expect(timer.secondsLeft).toBe(0);

    timer.pause();
    timer.start();
    expect(timer.secondsLeft).toBe(60);
  });

  it('formats minutes and seconds', () => {
    expect(formatSeconds(180)).toBe('3:00');
    expect(formatSeconds(9)).toBe('0:09');
  });
});

import type { Timeouts } from './Timeouts';

interface HoldOptions {
  durationMs: number;
  idleLabel: string;
  holdingLabel: (secondsLeft: number) => string;
  onComplete: () => void;
}

/** A button that only acts when held down, filling up while it waits. */
export function holdButton(
  button: HTMLButtonElement,
  timeouts: Timeouts,
  { durationMs, idleLabel, holdingLabel, onComplete }: HoldOptions,
): void {
  let holding = false;
  let stopUpdates: (() => void) | null = null;

  const release = () => {
    if (!holding) return;
    holding = false;
    stopUpdates?.();
    button.textContent = idleLabel;
    button.style.backgroundSize = '0 100%';
  };
  const press = () => {
    if (holding) return;
    holding = true;
    const end = Date.now() + durationMs;
    const update = () => {
      const remaining = end - Date.now();
      if (remaining <= 0) {
        onComplete();
        return;
      }
      button.textContent = holdingLabel(Math.ceil(remaining / 1000));
      button.style.backgroundSize = `${100 - (remaining / durationMs) * 100}% 100%`;
    };
    update();
    stopUpdates = timeouts.every(100, update);
  };

  button.addEventListener('pointerdown', (event) => {
    if (event.button === 0) press();
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('blur', release);
  button.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) press();
    }
  });
  button.addEventListener('keyup', release);
  button.addEventListener('contextmenu', (event) => event.preventDefault());
}

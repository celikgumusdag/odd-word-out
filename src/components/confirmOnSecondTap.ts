import { CONFIRM_WINDOW_MS } from '../config/rules';
import type { Timeouts } from './Timeouts';

/** Guards a destructive button: the first tap only asks, the second one acts. */
export function confirmOnSecondTap(
  button: HTMLButtonElement,
  timeouts: Timeouts,
  action: () => void,
): void {
  const label = button.textContent;
  let cancel: (() => void) | null = null;
  const disarm = () => {
    cancel?.();
    cancel = null;
    button.textContent = label;
  };

  button.addEventListener('click', () => {
    if (cancel) {
      disarm();
      action();
      return;
    }
    button.textContent = 'Tap to confirm';
    cancel = timeouts.after(CONFIRM_WINDOW_MS, disarm);
  });
}

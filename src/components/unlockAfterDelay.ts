import { TAP_LOCK_MS } from '../config/rules';
import type { Timeouts } from './Timeouts';

export function unlockAfterDelay(button: HTMLButtonElement, timeouts: Timeouts): void {
  button.disabled = true;
  timeouts.after(TAP_LOCK_MS, () => {
    if (button.isConnected) button.disabled = false;
  });
}

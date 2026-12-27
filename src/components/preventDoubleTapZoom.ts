const DOUBLE_TAP_MS = 500;
const ACTIVE = 'button:enabled, input, summary, a, label';

/**
 * iOS Safari zooms in on a double tap when the second tap lands on something that
 * can't be tapped, such as a button that the first tap has just disabled. Enabled
 * controls are left alone, so fast taps on them keep counting.
 */
export function preventDoubleTapZoom(): void {
  let lastTap = Number.NEGATIVE_INFINITY;
  document.addEventListener(
    'touchend',
    (event) => {
      const isDoubleTap = event.timeStamp - lastTap < DOUBLE_TAP_MS;
      lastTap = event.timeStamp;
      const target = event.target instanceof Element ? event.target : null;
      if (isDoubleTap && event.cancelable && !target?.closest(ACTIVE)) event.preventDefault();
    },
    { passive: false },
  );
}

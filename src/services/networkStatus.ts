/** Shows the banner while the device is offline. */
export function showWhenOffline(banner: HTMLElement): void {
  const sync = () => {
    banner.hidden = navigator.onLine;
  };
  addEventListener('online', sync);
  addEventListener('offline', sync);
  sync();
}

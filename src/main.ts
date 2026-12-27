import { App } from './app/App';
import { preventDoubleTapZoom } from './components/preventDoubleTapZoom';

// iOS Safari ignores user-scalable=no, so cancel its pinch gesture too
if (navigator.maxTouchPoints > 0) {
  document.addEventListener('gesturestart', (event) => event.preventDefault());
  preventDoubleTapZoom();
}

const root = document.getElementById('app');
const netStatus = document.getElementById('net');
if (!root || !netStatus) throw new Error('index.html is missing #app or #net.');

new App(__APP_VERSION__, root).start(netStatus);

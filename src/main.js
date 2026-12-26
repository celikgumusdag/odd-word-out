import { GameApp } from "./GameApp.js";

// iOS Safari ignores user-scalable=no, so cancel its pinch gesture too
if (navigator.maxTouchPoints > 0) {
  document.addEventListener("gesturestart", event => event.preventDefault());
}

new GameApp(__APP_VERSION__).start();

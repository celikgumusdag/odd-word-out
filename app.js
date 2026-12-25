import { GameApp } from "./js/GameApp.js";

export const VERSION = "1.3.3";

// iOS Safari ignores user-scalable=no, so cancel its pinch gesture too
if (navigator.maxTouchPoints > 0) {
  document.addEventListener("gesturestart", event => event.preventDefault());
}

new GameApp(VERSION).start();

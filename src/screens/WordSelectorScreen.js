import styles from "../styles/screens/word-selector.css?inline";
import template from "../templates/word-selector.html?raw";
import { Screen } from "../Screen.js";

export class WordSelectorScreen extends Screen {
  constructor(app) {
    super(app, template, styles);
    this.isPrivateScreen = true;
    this.cancelInterval = null;
    this.lockTimer = null;
    this.holding = false;
  }

  onMount() {
    const playerNumber = this.app.state.round.playerIndex + 1;
    this.element("#current-player").textContent = `Player ${playerNumber} of ${this.app.state.playerCount}`;
    this.element("#handoff-title").textContent = `Pass the phone to Player ${playerNumber}`;
    const revealButton = this.element("#reveal-word");
    revealButton.disabled = true;
    this.lockTimer = setTimeout(() => {
      if (revealButton.isConnected) revealButton.disabled = false;
    }, 600);
    revealButton.addEventListener("click", () => this.app.navigate("wordReveal"));
    this.bindCancelButton(this.element("#cancel-round"));
  }

  bindCancelButton(button) {
    const duration = 5000;
    const release = () => {
      if (!this.holding) return;
      this.holding = false;
      clearInterval(this.cancelInterval);
      this.cancelInterval = null;
      button.textContent = "Cancel Round";
      button.style.backgroundSize = "0 100%";
    };
    const press = () => {
      if (this.holding) return;
      this.holding = true;
      const end = Date.now() + duration;
      const update = () => {
        const remaining = end - Date.now();
        if (remaining <= 0) {
          this.app.navigate("playerSelector");
          return;
        }
        button.textContent = `Cancelling.. ${Math.ceil(remaining / 1000)}`;
        button.style.backgroundSize = `${100 - remaining / duration * 100}% 100%`;
      };
      update();
      this.cancelInterval = setInterval(update, 100);
    };

    button.addEventListener("pointerdown", event => {
      if (event.button === 0) press();
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("blur", release);
    button.addEventListener("keydown", event => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (!event.repeat) press();
      }
    });
    button.addEventListener("keyup", release);
    button.addEventListener("contextmenu", event => event.preventDefault());
  }

  destroy() {
    clearInterval(this.cancelInterval);
    clearTimeout(this.lockTimer);
  }
}

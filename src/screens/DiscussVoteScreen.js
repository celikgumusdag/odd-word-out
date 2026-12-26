import styles from "../styles/screens/discuss-vote.css?inline";
import template from "../templates/discuss-vote.html?raw";
import { AudioManager } from "../AudioManager.js";
import { Screen } from "../Screen.js";

export class DiscussVoteScreen extends Screen {
  constructor(app) {
    super(app, template, styles);
    this.audio = new AudioManager();
    this.totalSeconds = 180;
    this.secondsLeft = this.totalSeconds;
    this.endTime = 0;
    this.interval = null;
  }

  onMount() {
    this.display = this.element("#timer-display");
    this.toggleButton = this.element("#timer-toggle");
    this.optionButtons = [...this.app.root.querySelectorAll("[data-minutes]")];
    this.optionButtons.forEach(button => button.addEventListener("click", () => {
      this.stop();
      this.totalSeconds = Number(button.dataset.minutes) * 60;
      this.secondsLeft = this.totalSeconds;
      this.toggleButton.textContent = "Start timer";
      this.toggleButton.className = "green";
      this.optionButtons.forEach(option => option.classList.toggle("on", option === button));
      this.updateDisplay();
    }));
    this.toggleButton.addEventListener("click", () => this.toggleTimer());
    this.element("#reveal-imposter").addEventListener("click", () => {
      this.app.navigate("result");
    });
    this.updateDisplay();
  }

  toggleTimer() {
    if (this.endTime) {
      this.stop();
      this.toggleButton.textContent = "Resume timer";
      this.toggleButton.className = "green";
      return;
    }

    if (!this.secondsLeft) this.secondsLeft = this.totalSeconds;
    this.endTime = Date.now() + this.secondsLeft * 1000;
    this.toggleButton.textContent = "Pause timer";
    this.toggleButton.className = "orange";
    this.updateDisplay();
    this.audio.unlock();
    this.audio.tick(this.secondsLeft <= 10);
    this.interval = setInterval(() => this.updateTimer(), 100);
  }

  updateTimer() {
    const remaining = Math.max(0, Math.ceil((this.endTime - Date.now()) / 1000));
    if (remaining === this.secondsLeft) return;
    this.secondsLeft = remaining;
    this.updateDisplay();
    if (remaining) {
      this.audio.tick(remaining <= 10);
      return;
    }

    this.stop();
    this.audio.timeUp();
    this.toggleButton.textContent = "Restart timer";
    this.toggleButton.className = "green";
    this.display.textContent = "Time’s up!";
    this.display.className = "big urgent boom";
    navigator.vibrate?.([300, 150, 300, 150, 600]);
  }

  updateDisplay() {
    this.display.className = this.secondsLeft <= 10 ? "big urgent" : "big";
    this.display.textContent = `${Math.floor(this.secondsLeft / 60)}:${String(this.secondsLeft % 60).padStart(2, "0")}`;
  }

  stop() {
    clearInterval(this.interval);
    this.interval = null;
    this.endTime = 0;
  }

  destroy() {
    this.stop();
  }
}

import styles from "../styles/screens/result.css?inline";
import template from "../templates/result.html?raw";
import { Screen } from "../Screen.js";

export class ResultScreen extends Screen {
  constructor(app) {
    super(app, template, styles);
    this.lockTimer = null;
  }

  onMount() {
    const { round } = this.app.state;
    this.element("#imposter-player").textContent = `Player ${round.imposter + 1}`;
    this.element("#imposter-word").textContent = round.pair.incorrect;
    this.element("#correct-word").textContent = round.pair.correct;
    const playAgain = this.element("#play-again");
    playAgain.disabled = true;
    this.lockTimer = setTimeout(() => {
      if (playAgain.isConnected) playAgain.disabled = false;
    }, 600);
    playAgain.addEventListener("click", () => {
      this.app.state.startRound();
      this.app.navigate("wordSelector");
    });
    this.element("#change-player-count").addEventListener("click", () => {
      this.app.navigate("playerSelector");
    });
  }

  destroy() {
    clearTimeout(this.lockTimer);
  }
}

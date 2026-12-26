import styles from "../styles/screens/word-reveal.css?inline";
import template from "../templates/word-reveal.html?raw";
import { Screen } from "../Screen.js";

export class WordRevealScreen extends Screen {
  constructor(app) {
    super(app, template, styles);
    this.isPrivateScreen = true;
    this.lockTimer = null;
  }

  onMount() {
    const playerIndex = this.app.state.round.playerIndex;
    this.element("#word-owner").textContent = `Player ${playerIndex + 1}, your word is`;
    this.element("#secret-word").textContent = this.app.state.wordForCurrentPlayer();
    const nextButton = this.element("#next-player");
    nextButton.disabled = true;
    this.lockTimer = setTimeout(() => {
      if (nextButton.isConnected) nextButton.disabled = false;
    }, 600);
    nextButton.addEventListener("click", () => {
      this.app.navigate(this.app.state.nextPlayer() ? "wordSelector" : "discussVote");
    });
  }

  destroy() {
    clearTimeout(this.lockTimer);
  }
}

import { Screen } from "../Screen.js";

export class PlayerSelectorScreen extends Screen {
  constructor(app) {
    super(app, "./pages/player-selector.html", "./styles/screens/player-selector.css");
  }

  onMount() {
    this.app.state.round = null;
    this.playerCount = this.element("#player-count");
    this.decreaseButton = this.element("#decrease-players");
    this.increaseButton = this.element("#increase-players");
    this.startButton = this.element("#start-round");

    this.decreaseButton.addEventListener("click", () => {
      this.app.state.setPlayerCount(this.app.state.playerCount - 1);
      this.updatePlayerCount();
    });
    this.increaseButton.addEventListener("click", () => {
      this.app.state.setPlayerCount(this.app.state.playerCount + 1);
      this.updatePlayerCount();
    });
    this.startButton.addEventListener("click", () => {
      this.app.state.startRound();
      this.app.navigate("wordSelector");
    });
    this.element("#manage-word-bank").addEventListener("click", () => {
      this.app.navigate("manageWordBank");
    });

    this.updatePlayerCount();
  }

  updatePlayerCount() {
    const count = this.app.state.playerCount;
    this.playerCount.textContent = count;
    this.decreaseButton.disabled = count <= 3;
    this.increaseButton.disabled = count >= 20;
    this.element("#empty-bank-message").hidden = this.app.state.bank.length > 0;
    this.startButton.disabled = this.app.state.bank.length === 0;
  }
}

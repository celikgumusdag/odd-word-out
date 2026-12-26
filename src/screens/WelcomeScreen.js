import styles from "../styles/screens/welcome.css?inline";
import template from "../templates/welcome.html?raw";
import { Screen } from "../Screen.js";

export class WelcomeScreen extends Screen {
  constructor(app) {
    super(app, template, styles);
  }

  onMount() {
    const logo = this.element(".welcome-logo");
    logo.addEventListener("error", () => {
      const heading = document.createElement("h1");
      heading.textContent = "Odd Word Out";
      logo.replaceWith(heading);
    }, { once: true });

    this.element("#version").textContent = `v${this.app.version}`;
    this.installButton = this.element("#install-app");
    this.installStatus = this.element("#install-status");
    this.installButton.hidden = !this.app.installPrompt;
    this.installButton.addEventListener("click", async () => {
      this.installButton.hidden = true;
      try {
        await this.app.requestInstall();
      } catch (error) {
        console.error("App installation prompt failed.", error);
        this.installStatus.textContent = "The installation prompt could not be opened.";
      }
    });
    this.element("#start-playing").addEventListener("click", () => {
      this.app.navigate("playerSelector");
    });
  }

  onInstallPrompt() {
    if (this.installButton) this.installButton.hidden = false;
  }
}

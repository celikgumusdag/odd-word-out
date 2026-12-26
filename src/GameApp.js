import { GameState } from "./GameState.js";
import { DiscussVoteScreen } from "./screens/DiscussVoteScreen.js";
import { ManageWordBankScreen } from "./screens/ManageWordBankScreen.js";
import { PlayerSelectorScreen } from "./screens/PlayerSelectorScreen.js";
import { ResultScreen } from "./screens/ResultScreen.js";
import { WelcomeScreen } from "./screens/WelcomeScreen.js";
import { WordSelectorScreen } from "./screens/WordSelectorScreen.js";
import { WordRevealScreen } from "./screens/WordRevealScreen.js";

const SCREENS = {
  welcome: WelcomeScreen,
  playerSelector: PlayerSelectorScreen,
  manageWordBank: ManageWordBankScreen,
  wordSelector: WordSelectorScreen,
  wordReveal: WordRevealScreen,
  discussVote: DiscussVoteScreen,
  result: ResultScreen
};

export class GameApp {
  constructor(version) {
    this.version = version;
    this.state = new GameState();
    this.root = document.getElementById("app");
    // Appended at run time so it always follows the shared stylesheet in the cascade.
    this.screenStyle = document.head.appendChild(document.createElement("style"));
    this.netStatus = document.getElementById("net");
    this.currentScreen = null;
    this.installPrompt = null;
  }

  start() {
    this.registerEvents();
    this.navigate("welcome");
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(error => {
        console.error("Service worker registration failed.", error);
      });
    }
  }

  navigate(name) {
    const ScreenType = SCREENS[name];
    if (!ScreenType) throw new Error(`Unknown screen: ${name}`);
    this.show(new ScreenType(this));
  }

  show(screen) {
    if (this.currentScreen) this.currentScreen.destroy();
    this.currentScreen = screen;
    screen.mount();
    window.scrollTo(0, 0);
  }

  setStyles(styles) {
    this.screenStyle.textContent = styles;
  }

  requestInstall() {
    const event = this.installPrompt;
    if (!event) return Promise.resolve(false);
    this.installPrompt = null;
    return Promise.resolve(event.prompt()).then(() => event.userChoice).then(() => true);
  }

  registerEvents() {
    addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      this.installPrompt = event;
      this.currentScreen?.onInstallPrompt();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.currentScreen?.isPrivateScreen) {
        this.navigate("wordSelector");
      }
    });

    const syncNetworkStatus = () => { this.netStatus.hidden = navigator.onLine; };
    addEventListener("online", syncNetworkStatus);
    addEventListener("offline", syncNetworkStatus);
    syncNetworkStatus();
  }
}

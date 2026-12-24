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
    this.screenStylesheet = document.getElementById("screen-stylesheet");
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
    this.root.setAttribute("aria-busy", "true");
    screen.mount().then(() => {
      if (this.currentScreen === screen) this.root.removeAttribute("aria-busy");
    }).catch(error => {
      if (this.currentScreen !== screen) return;
      console.error("Unable to load screen.", error);
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent = `Unable to load this screen: ${error.message}`;
      this.root.replaceChildren(message);
      this.root.removeAttribute("aria-busy");
    });
    window.scrollTo(0, 0);
  }

  setStylesheet(path) {
    this.screenStylesheet.href = path;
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

export class Screen {
  constructor(app, templatePath, stylesheetPath) {
    this.app = app;
    this.templatePath = templatePath;
    this.stylesheetPath = stylesheetPath;
    this.isPrivateScreen = false;
  }

  async mount() {
    const response = await fetch(this.templatePath);
    if (!response.ok) {
      throw new Error(`Request for ${this.templatePath} failed with status ${response.status}.`);
    }

    const markup = await response.text();
    if (this.app.currentScreen !== this) return;

    const template = document.createElement("template");
    template.innerHTML = markup;
    this.app.root.replaceChildren(template.content.cloneNode(true));
    this.app.setStylesheet(this.stylesheetPath);
    this.onMount();
  }

  onMount() {}
  onInstallPrompt() {}
  destroy() {}

  element(selector) {
    return this.app.root.querySelector(selector);
  }

  createButton(label, action, className = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.className = className;
    if (action) button.addEventListener("click", action);
    return button;
  }
}

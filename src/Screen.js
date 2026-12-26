export class Screen {
  constructor(app, template, styles) {
    this.app = app;
    this.template = template;
    this.styles = styles;
    this.isPrivateScreen = false;
  }

  mount() {
    const template = document.createElement("template");
    template.innerHTML = this.template;
    this.app.root.replaceChildren(template.content.cloneNode(true));
    this.app.setStyles(this.styles);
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

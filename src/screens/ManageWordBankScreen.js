import styles from "../styles/screens/manage-word-bank.css?inline";
import template from "../templates/manage-word-bank.html?raw";
import { Screen } from "../Screen.js";
import { GameState } from "../GameState.js";

export class ManageWordBankScreen extends Screen {
  constructor(app) {
    super(app, template, styles);
    this.editingIndex = -1;
    this.confirmationTimers = [];
  }

  onMount() {
    this.correctInput = this.element("#correct-word");
    this.imposterInput = this.element("#imposter-word");
    this.saveButton = this.element("#save-word");
    this.cancelButton = this.element("#cancel-edit");

    this.saveButton.addEventListener("click", () => this.saveWord());
    this.cancelButton.addEventListener("click", () => this.clearEditor());
    this.element("#save-and-go-back").addEventListener("click", () => this.finish());
    this.arm(this.element("#delete-all"), "Delete all", () => this.commit([], ""));
    this.arm(this.element("#reset-defaults"), "Reset to defaults", () => {
      this.commit(GameState.defaultWords, "");
    });
    this.renderList();
  }

  saveWord() {
    const pair = { correct: this.correctInput.value, incorrect: this.imposterInput.value };
    if (!GameState.isValidPair(pair)) {
      this.setStatus("Enter two different words.");
      return false;
    }

    const next = [...this.app.state.bank];
    const old = next[this.editingIndex];
    const clean = GameState.cleanPair(pair);
    if (this.editingIndex >= 0) next[this.editingIndex] = clean;
    else next.unshift(clean);

    this.editingIndex = -1;
    this.correctInput.value = "";
    this.imposterInput.value = "";
    this.updateEditor();
    this.commit(next, old ? "Changes saved." : "Word added.");
    return true;
  }

  finish() {
    const old = this.app.state.bank[this.editingIndex];
    const pending = old
      ? this.correctInput.value !== old.correct || this.imposterInput.value !== old.incorrect
      : this.correctInput.value.trim() || this.imposterInput.value.trim();
    if (pending && !this.saveWord()) return;
    this.app.navigate("playerSelector");
  }

  clearEditor() {
    this.editingIndex = -1;
    this.correctInput.value = "";
    this.imposterInput.value = "";
    this.updateEditor();
    this.setStatus("");
  }

  updateEditor() {
    const editing = this.editingIndex >= 0;
    const pair = this.app.state.bank[this.editingIndex];
    this.saveButton.textContent = editing ? "Save changes" : "Add word";
    this.cancelButton.hidden = !editing;
    this.correctInput.value = pair?.correct ?? "";
    this.imposterInput.value = pair?.incorrect ?? "";
  }

  commit(next, message, undo) {
    this.app.state.bank = next;
    this.editingIndex = -1;
    this.updateEditor();
    const saved = this.app.state.saveBank();
    this.renderList();
    this.setStatus(saved ? message : "Changed for now, but this browser couldn’t save it.", undo);
  }

  remove(index) {
    const before = [...this.app.state.bank];
    const deleted = before[index];
    this.commit(before.filter((_, itemIndex) => itemIndex !== index), `“${deleted.correct}” deleted.`, () => {
      this.commit(before, "Restored.");
    });
  }

  edit(index) {
    this.editingIndex = index;
    this.updateEditor();
    this.setStatus("");
    this.correctInput.focus();
  }

  renderList() {
    const list = this.element("#word-list");
    const pairs = this.app.state.bank.map((pair, index) => {
      const item = document.createElement("li");
      const card = document.createElement("div");
      card.className = "word-pair-card";
      const words = document.createElement("span");
      const correct = document.createElement("b");
      correct.textContent = pair.correct;
      const imposter = document.createElement("small");
      imposter.textContent = `Imposter: ${pair.incorrect}`;
      words.append(correct, imposter);
      card.append(words);
      card.append(this.createButton("Edit", () => this.edit(index)));
      const deleteButton = this.createButton("Delete", null, "danger");
      this.arm(deleteButton, "Delete", () => this.remove(index));
      card.append(deleteButton);
      item.append(card);
      this.bindSwipe(item, card, () => this.remove(index), () => this.edit(index));
      return item;
    });
    list.replaceChildren(...pairs);
    this.element("#word-bank-count").textContent = `Word bank (${this.app.state.bank.length})`;
    this.element("#delete-all").disabled = this.app.state.bank.length === 0;
  }

  setStatus(message, undo) {
    const status = this.element("#bank-status");
    status.replaceChildren();
    status.textContent = message;
    if (undo) {
      const undoButton = this.createButton("Undo", undo);
      status.append(undoButton);
    }
  }

  arm(button, label, action) {
    let ready = false;
    let timer = null;
    button.addEventListener("click", () => {
      if (ready) {
        clearTimeout(timer);
        ready = false;
        button.textContent = label;
        action();
        return;
      }
      ready = true;
      button.textContent = "Tap to confirm";
      timer = setTimeout(() => {
        ready = false;
        button.textContent = label;
      }, 2500);
      this.confirmationTimers.push(timer);
    });
  }

  bindSwipe(item, card, onRight, onLeft) {
    let startX = null;
    let startY = 0;
    let distance = 0;
    let dragging = false;
    const reset = () => {
      startX = null;
      dragging = false;
      distance = 0;
      card.style.transform = "";
      item.className = "";
    };

    card.addEventListener("pointerdown", event => {
      if (!event.target.closest("button")) {
        startX = event.clientX;
        startY = event.clientY;
      }
    });
    card.addEventListener("pointermove", event => {
      if (startX === null) return;
      const movement = event.clientX - startX;
      if (!dragging) {
        if (Math.abs(movement) < 10) return;
        if (Math.abs(movement) < Math.abs(event.clientY - startY)) return reset();
        dragging = true;
        card.setPointerCapture(event.pointerId);
      }
      distance = movement;
      card.style.transform = `translateX(${distance}px)`;
      item.className = distance > 0 ? "delete-swipe" : "edit-swipe";
    });
    card.addEventListener("pointerup", () => {
      const movement = distance;
      reset();
      if (movement > 90) onRight();
      else if (movement < -90) onLeft();
    });
    card.addEventListener("pointercancel", reset);
  }

  destroy() {
    this.confirmationTimers.forEach(clearTimeout);
  }
}

import type { AppContext } from '../app/context';
import { confirmOnSecondTap } from '../components/confirmOnSecondTap';
import { createButton } from '../components/createButton';
import { wordPairItem } from '../components/wordPairItem';
import { cleanPair, isValidPair, type WordPair } from '../domain/WordPair';
import styles from '../styles/screens/manage-word-bank.css?inline';
import template from '../templates/manage-word-bank.html?raw';
import { Screen } from './Screen';

export class ManageWordBankScreen extends Screen {
  /** Position of the pair being edited, or -1 while adding a new one. */
  private editingIndex = -1;

  constructor(app: AppContext) {
    super(app, template, styles);
  }

  protected onMount(): void {
    this.onClick('#save-word', () => this.saveWord());
    this.onClick('#cancel-edit', () => this.clearEditor());
    this.onClick('#save-and-go-back', () => this.finish());
    confirmOnSecondTap(this.button('#delete-all'), this.timeouts, () => this.commit([], ''));
    confirmOnSecondTap(this.button('#reset-random'), this.timeouts, () => this.resetToRandom());
    this.renderList();
  }

  private get correctInput(): HTMLInputElement {
    return this.element<HTMLInputElement>('#correct-word');
  }

  private get imposterInput(): HTMLInputElement {
    return this.element<HTMLInputElement>('#imposter-word');
  }

  private saveWord(): boolean {
    const pair = { correct: this.correctInput.value, incorrect: this.imposterInput.value };
    if (!isValidPair(pair)) {
      this.setStatus('Enter two different words.');
      return false;
    }

    const next = [...this.app.state.bank.pairs];
    const editing = next[this.editingIndex] !== undefined;
    if (editing) next[this.editingIndex] = cleanPair(pair);
    else next.unshift(cleanPair(pair));

    this.commit(next, editing ? 'Changes saved.' : 'Word added.');
    return true;
  }

  /** Leaves the screen, saving anything still typed in the editor. */
  private finish(): void {
    const old = this.app.state.bank.pairs[this.editingIndex];
    const pending = old
      ? this.correctInput.value !== old.correct || this.imposterInput.value !== old.incorrect
      : this.correctInput.value.trim() || this.imposterInput.value.trim();
    if (pending && !this.saveWord()) return;
    this.app.navigate('playerSelector');
  }

  private clearEditor(): void {
    this.editingIndex = -1;
    this.updateEditor();
    this.setStatus('');
  }

  private updateEditor(): void {
    const pair = this.app.state.bank.pairs[this.editingIndex];
    this.button('#save-word').textContent = pair ? 'Save changes' : 'Add word';
    this.button('#cancel-edit').hidden = !pair;
    this.correctInput.value = pair?.correct ?? '';
    this.imposterInput.value = pair?.incorrect ?? '';
  }

  private commit(next: readonly WordPair[], message: string, undo?: () => void): void {
    const saved = this.app.state.bank.replace(next);
    this.editingIndex = -1;
    this.updateEditor();
    this.renderList();
    this.setStatus(saved ? message : 'Changed for now, but this browser couldn’t save it.', undo);
  }

  private resetToRandom(): void {
    const { bank } = this.app.state;
    const before = [...bank.pairs];
    const next = bank.randomPairs();
    this.commit(next, `${next.length} new random pairs.`, () => this.commit(before, 'Restored.'));
  }

  private remove(index: number): void {
    const before = [...this.app.state.bank.pairs];
    const next = before.filter((_, itemIndex) => itemIndex !== index);
    this.commit(next, `“${before[index]?.correct}” deleted.`, () => {
      this.commit(before, 'Restored.');
    });
  }

  private edit(index: number): void {
    this.editingIndex = index;
    this.updateEditor();
    this.setStatus('');
    this.correctInput.focus();
  }

  private renderList(): void {
    const { bank } = this.app.state;
    const items = bank.pairs.map((pair, index) =>
      wordPairItem(pair, this.timeouts, {
        onEdit: () => this.edit(index),
        onDelete: () => this.remove(index),
      }),
    );
    this.element('#word-list').replaceChildren(...items);
    this.element('#word-bank-count').textContent = `Word bank (${bank.size})`;
    this.button('#delete-all').disabled = bank.size === 0;
  }

  private setStatus(message: string, undo?: () => void): void {
    const status = this.element('#bank-status');
    status.textContent = message;
    if (!undo) return;
    const undoButton = createButton('Undo');
    undoButton.addEventListener('click', undo);
    status.append(undoButton);
  }
}

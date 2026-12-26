import type { WordPair } from '../domain/WordPair';
import { confirmOnSecondTap } from './confirmOnSecondTap';
import { createButton } from './createButton';
import { swipeable } from './swipeable';
import type { Timeouts } from './Timeouts';

interface ItemActions {
  onEdit: () => void;
  onDelete: () => void;
}

/** One row of the word bank, with buttons and swipe gestures. */
export function wordPairItem(
  pair: WordPair,
  timeouts: Timeouts,
  { onEdit, onDelete }: ItemActions,
): HTMLLIElement {
  const item = document.createElement('li');
  const card = document.createElement('div');
  card.className = 'word-pair-card';

  const words = document.createElement('span');
  const correct = document.createElement('b');
  correct.textContent = pair.correct;
  const imposter = document.createElement('small');
  imposter.textContent = `Imposter: ${pair.incorrect}`;
  words.append(correct, imposter);

  const editButton = createButton('Edit');
  editButton.addEventListener('click', onEdit);
  const deleteButton = createButton('Delete', 'danger');
  confirmOnSecondTap(deleteButton, timeouts, onDelete);

  card.append(words, editButton, deleteButton);
  item.append(card);
  swipeable(item, card, { onRight: onDelete, onLeft: onEdit });
  return item;
}

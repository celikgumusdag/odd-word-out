import { button, expect, openPlayerSelector, test } from './fixtures';

test.beforeEach(async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Manage word bank').click();
  await expect(game.getByText('Word bank (30)')).toBeVisible();
});

test('adds, deletes and restores a word pair, and remembers the bank', async ({ game }) => {
  await game.getByLabel('Correct word (most players)').fill('Kiwi');
  await game.getByLabel('Imposter word').fill('kiwi ');
  await button(game, 'Add word').click();
  await expect(game.getByText('Enter two different words.')).toBeVisible();

  await game.getByLabel('Imposter word').fill('Mango');
  await button(game, 'Add word').click();
  await expect(game.getByText('Word bank (31)')).toBeVisible();

  const first = game.getByRole('listitem').first();
  await first.getByRole('button', { name: 'Delete' }).click();
  await first.getByRole('button', { name: 'Tap to confirm' }).click();
  await expect(game.getByText('“Kiwi” deleted.')).toBeVisible();
  await button(game, 'Undo').click();
  await expect(game.getByText('Word bank (31)')).toBeVisible();

  await game.reload();
  await openPlayerSelector(game);
  await button(game, 'Manage word bank').click();
  await expect(game.getByText('Word bank (31)')).toBeVisible();
});

test('needs a second tap to empty the bank and then blocks new rounds', async ({ game }) => {
  await button(game, 'Delete all').click();
  await game.clock.runFor(2600);
  await expect(button(game, 'Delete all')).toBeEnabled();
  await button(game, 'Delete all').click();
  await button(game, 'Tap to confirm').click();
  await button(game, '✓ Save and go back').click();
  await expect(game.getByText('Your word bank is empty.')).toBeVisible();
  await expect(button(game, 'Start round')).toBeDisabled();
});

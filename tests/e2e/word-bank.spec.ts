import { button, expect, openPlayerSelector, test } from './fixtures';

test.beforeEach(async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Manage word bank').click();
  await expect(game.getByText('Word bank (50)')).toBeVisible();
});

test('adds, deletes and restores a word pair, and remembers the bank', async ({ game }) => {
  await game.getByLabel('The word', { exact: true }).fill('Kiwi');
  await game.getByLabel('The imposter word').fill('kiwi ');
  await button(game, 'Add word').click();
  await expect(game.getByText('Enter two different words.')).toBeVisible();

  await game.getByLabel('The imposter word').fill('Mango');
  await button(game, 'Add word').click();
  await expect(game.getByText('Word bank (51)')).toBeVisible();

  const first = game.getByRole('listitem').first();
  await first.getByRole('button', { name: 'Delete' }).click();
  await first.getByRole('button', { name: 'Tap to confirm' }).click();
  await expect(game.getByText('“Kiwi” deleted.')).toBeVisible();
  await button(game, 'Undo').click();
  await expect(game.getByText('Word bank (51)')).toBeVisible();

  await game.reload();
  await openPlayerSelector(game);
  await button(game, 'Manage word bank').click();
  await expect(game.getByText('Word bank (51)')).toBeVisible();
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

test('swaps the bank for 50 other random pairs, and can undo it', async ({ game }) => {
  const words = game.locator('#word-list b');
  const before = await words.allInnerTexts();
  await button(game, 'Reset to random').click();
  await button(game, 'Tap to confirm').click();
  await expect(game.getByText('50 new random pairs.')).toBeVisible();
  await expect(game.getByText('Word bank (50)')).toBeVisible();
  expect(await words.allInnerTexts()).not.toEqual(before);
  await button(game, 'Undo').click();
  expect(await words.allInnerTexts()).toEqual(before);
});

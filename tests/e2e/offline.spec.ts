import { button, expect, test } from './fixtures';

test('keeps working offline after the first visit', async ({ game, context }) => {
  await game.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await game.reload();
  await button(game, 'Start playing').click();
  await expect(game.getByText('How many players?')).toBeVisible();
  await button(game, 'Start round').click();
  await expect(button(game, 'Reveal my word')).toBeVisible();
});

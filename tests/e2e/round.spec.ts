import { button, expect, openPlayerSelector, tapWhenUnlocked, test } from './fixtures';

test('plays a full round and reveals the one player with a different word', async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Fewer players').click();
  await button(game, 'Start round').click();

  const words: string[] = [];
  for (let player = 1; player <= 3; player++) {
    await expect(game.getByText(`Player ${player} of 3`)).toBeVisible();
    await expect(button(game, 'Reveal my word')).toBeDisabled();
    await tapWhenUnlocked(game, 'Reveal my word');
    await expect(game.getByText(`Player ${player}, your word is`)).toBeVisible();
    words.push(await game.locator('#secret-word').innerText());
    await tapWhenUnlocked(game, 'Next');
  }

  await button(game, 'Start voting').click();
  const imposter = words.findIndex((word) => words.filter((other) => other === word).length === 1);
  const suspects = [0, 1, 2].map((voter) => (voter === imposter ? (imposter + 1) % 3 : imposter));
  for (const [voter, suspect] of suspects.entries()) {
    await expect(game.getByText(`Player ${voter + 1}, vote now`)).toBeVisible();
    await expect(button(game, `Player ${voter + 1}`)).toHaveCount(0);
    await expect(button(game, 'Choose a player')).toBeDisabled();
    await button(game, `Player ${suspect + 1}`).click();
    await button(game, 'Confirm vote').click();
  }

  await expect(game.getByText(`You chose Player ${imposter + 1}`)).toBeVisible();
  await expect(game.locator('.reveal-card.open')).toHaveCount(0);
  await expect(button(game, 'Show the words')).toBeHidden();
  await game.clock.runFor(2600);
  await expect(game.locator('.reveal-card.open')).toHaveCount(3);
  await expect(game.getByText('Imposter caught!')).toBeVisible();
  await expect(game.locator('.reveal-card.imposter')).toContainText(`Player ${imposter + 1}`);
  await tapWhenUnlocked(game, 'Show the words');

  const theirs = await game.locator('#imposter-word').innerText();
  const everyone = await game.locator('#correct-word').innerText();
  expect(words).toEqual(words.map((_, index) => (index === imposter ? theirs : everyone)));
  await expect(game.getByText('Everyone found the imposter')).toBeVisible();
  await expect(game.locator('#scores .total')).toHaveText(['5', '5', '0']);

  await tapWhenUnlocked(game, 'Play again');
  await expect(game.getByText('Player 1 of 3')).toBeVisible();
});

test('tells the imposter their role when the box is ticked, and asks again after the round', async ({
  game,
}) => {
  await openPlayerSelector(game);
  const box = game.getByLabel('Imposter knows they’re the imposter');
  await expect(box).not.toBeChecked();
  await box.check();
  await button(game, 'Fewer players').click();
  await button(game, 'Start round').click();

  const cards: string[] = [];
  const roles: number[] = [];
  for (let player = 1; player <= 3; player++) {
    await tapWhenUnlocked(game, 'Reveal my word');
    cards.push(await game.locator('#secret-word').innerText());
    const told = await game.locator('#imposter-role').isVisible();
    if (told) roles.push(player - 1);
    const owner = told ? 'you are the' : 'your word is';
    await expect(game.getByText(`Player ${player}, ${owner}`)).toBeVisible();
    await tapWhenUnlocked(game, 'Next');
  }
  expect(roles).toHaveLength(1);
  const imposter = roles[0] ?? 0;

  await button(game, 'Start voting').click();
  for (let voter = 0; voter < 3; voter++) {
    const suspect = voter === imposter ? (imposter + 1) % 3 : imposter;
    await button(game, `Player ${suspect + 1}`).click();
    await button(game, 'Confirm vote').click();
  }
  await game.clock.runFor(2600);
  await tapWhenUnlocked(game, 'Show the words');
  await expect(game.locator('#correct-word')).toHaveText(cards[(imposter + 1) % 3] ?? '');
  await expect(game.locator('#imposter-word')).toHaveText(cards[imposter] ?? '');

  await expect(box).toBeChecked();
  await box.uncheck();
  await tapWhenUnlocked(game, 'Play again');
  for (let player = 0; player < 3; player++) {
    await tapWhenUnlocked(game, 'Reveal my word');
    await expect(game.locator('#imposter-role')).toBeHidden();
    await tapWhenUnlocked(game, 'Next');
  }
});

test('votes again after a tie', async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Start round').click();
  for (let player = 0; player < 4; player++) {
    await tapWhenUnlocked(game, 'Reveal my word');
    await tapWhenUnlocked(game, 'Next');
  }
  const vote = async (suspects: number[]) => {
    for (const suspect of suspects) {
      await button(game, `Player ${suspect}`).click();
      await button(game, 'Confirm vote').click();
    }
  };
  await button(game, 'Start voting').click();
  await vote([2, 1, 1, 2]);
  await expect(game.getByText('It’s a tie!')).toBeVisible();
  await expect(game.getByText('2 votes each')).toBeVisible();

  await tapWhenUnlocked(game, 'Vote again');
  await expect(game.getByText('Player 1, vote now')).toBeVisible();
  await vote([2, 1, 1, 1]);
  await expect(game.getByText('You chose Player 1')).toBeVisible();
});

test('names are optional, used everywhere and remembered', async ({ game }) => {
  await openPlayerSelector(game);
  await game.getByText('Player names (optional)').click();
  await game.getByLabel('Name of player 1').fill('Ada');
  await game.reload();
  await openPlayerSelector(game);
  await button(game, 'Start round').click();
  await expect(game.getByText('Pass the phone to Ada')).toBeVisible();
  await tapWhenUnlocked(game, 'Reveal my word');
  await expect(game.getByText('Ada, your word is')).toBeVisible();
  await tapWhenUnlocked(game, 'Next');
  await expect(game.getByText('Pass the phone to Player 2')).toBeVisible();
});

test('keeps the player count between 3 and 20', async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Fewer players').click();
  await expect(button(game, 'Fewer players')).toBeDisabled();
  for (let count = 3; count < 20; count++) await button(game, 'More players').click();
  await expect(game.locator('#player-count')).toHaveText('20');
  await expect(button(game, 'More players')).toBeDisabled();
});

test('cancels a round only when the button is held for five seconds', async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Start round').click();
  const cancel = game.locator('#cancel-round');

  await cancel.focus();
  await game.keyboard.down('Enter');
  await game.clock.runFor(2000);
  await expect(cancel).toHaveText(/Cancelling\.\. \d/);
  await game.keyboard.up('Enter');
  await expect(cancel).toHaveText('Cancel Round');

  await game.keyboard.down('Enter');
  await game.clock.runFor(5200);
  await expect(game.getByText('How many players?')).toBeVisible();
});

test('hides the secret word when the app goes to the background', async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Start round').click();
  await tapWhenUnlocked(game, 'Reveal my word');
  await expect(game.locator('#secret-word')).toBeVisible();

  await game.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(button(game, 'Reveal my word')).toBeVisible();
  await expect(game.locator('#secret-word')).toHaveCount(0);
});

test('runs, pauses and finishes the discussion timer', async ({ game }) => {
  await openPlayerSelector(game);
  await button(game, 'Fewer players').click();
  await button(game, 'Start round').click();
  for (let player = 0; player < 3; player++) {
    await tapWhenUnlocked(game, 'Reveal my word');
    await tapWhenUnlocked(game, 'Next');
  }
  const display = game.locator('#timer-display');
  await button(game, '1 min').click();
  await expect(display).toHaveText('1:00');
  await button(game, 'Start timer').click();
  await game.clock.runFor(5000);
  await button(game, 'Pause timer').click();
  await expect(display).toHaveText(/0:5\d/);
  await button(game, 'Resume timer').click();
  await game.clock.runFor(61_000);
  await expect(display).toHaveText('Time’s up!');
  await expect(button(game, 'Restart timer')).toBeVisible();
});

test('a second tap on a button that just got disabled can not zoom the page', async ({ game }) => {
  await openPlayerSelector(game);
  const cancelled = await game.evaluate(() => {
    const tap = (selector: string) => {
      const event = new TouchEvent('touchend', { bubbles: true, cancelable: true });
      document.querySelector(selector)?.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const fewer = document.querySelector<HTMLButtonElement>('#decrease-players');
    const first = tap('#decrease-players');
    fewer?.click();
    return { first, disabled: tap('#decrease-players'), enabled: tap('#increase-players') };
  });
  expect(cancelled).toEqual({ first: false, disabled: true, enabled: false });
});

test('shows the vector logo', async ({ game }) => {
  const logo = game.getByAltText('Odd Word Out logo');
  await expect(logo).toHaveAttribute('src', './logo.svg');
  await expect(logo).toHaveJSProperty('complete', true);
});

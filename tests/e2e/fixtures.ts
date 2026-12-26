import { test as base, expect, type Page } from '@playwright/test';

/** Every test starts on the welcome screen, offline from third parties, with a paused clock. */
export const test = base.extend<{ game: Page }>({
  game: async ({ page, context }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await context.route(
      (url) => url.hostname !== 'localhost',
      (route) => route.abort(),
    );
    await page.clock.install();
    await page.goto('/');
    await page.getByRole('button', { name: 'Start playing' }).waitFor();
    await use(page);
    expect(errors).toEqual([]);
  },
});

export const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

export async function openPlayerSelector(page: Page): Promise<void> {
  await button(page, 'Start playing').click();
  await expect(page.getByText('How many players?')).toBeVisible();
}

/** Buttons that guard against double taps unlock after a short delay. */
export async function tapWhenUnlocked(page: Page, name: string): Promise<void> {
  await page.clock.runFor(700);
  await button(page, name).click();
}

export { expect };

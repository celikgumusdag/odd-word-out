import { expect, test } from './fixtures';

// iOS 27 shows a letter on the Home Screen when it has to download the icon.
test('carries the Home Screen icon inside the page', async ({ game }) => {
  const icon = game.locator('link[rel="apple-touch-icon"]');
  await expect(icon).toHaveAttribute('href', /^data:image\/png;base64,/);
  const size = await icon.evaluate(async (link: HTMLLinkElement) => {
    const image = new Image();
    image.src = link.href;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  });
  expect(size).toEqual([180, 180]);
});

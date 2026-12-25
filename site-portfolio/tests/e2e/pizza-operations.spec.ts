import { test, expect } from '@playwright/test';
import { href } from '../../src/app/routes';
import { library } from '../../src/content/pizzaClips';
test('all films and independent covers load, keyboard enlargement restores focus', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp4')) requests.push(r.url());
  });
  await page.goto(href('pt', 'pizzaria'));
  expect(requests).toEqual([]);
  const clips = page.locator('.dg-frame video');
  await expect(clips).toHaveCount(19);
  for (const [i, v] of (await clips.all()).entries()) {
    if (i >= 13 && i < 18) await expect(v).toHaveAttribute('src', library[i - 13].src);
    const meta = await v.evaluate(async (v) => {
      const img = new Image();
      img.src = v.poster;
      await img.decode();
      await new Promise<void>((resolve, reject) => {
        v.onloadedmetadata = () => resolve();
        v.onerror = reject;
        v.preload = 'metadata';
        v.load();
      });
      return [
        v.videoWidth,
        v.videoHeight,
        img.naturalWidth,
        img.naturalHeight,
        v.width,
        v.height,
        v.duration,
        Number(v.closest('figure')!.querySelector('input')!.max),
      ];
    });
    expect(meta.slice(0, 2)).toEqual(meta.slice(2, 4));
    expect(meta.slice(0, 2)).toEqual(meta.slice(4, 6));
    expect(Math.abs(meta[6] - meta[7])).toBeLessThan(0.15);
  }
  const videoLinks = page.locator('.dg-open');
  await videoLinks.first().evaluate((first) => {
    const dialog = document.querySelector<HTMLDialogElement>('.dg-zoom')!;
    (first as HTMLAnchorElement).click();
    dialog.close();
    document.querySelectorAll<HTMLAnchorElement>('.dg-open')[1].click();
  });
  const enlargedVideo = page.locator('dialog.dg-zoom[open] video');
  const secondPath = (await videoLinks.nth(1).getAttribute('href'))!;
  await expect(enlargedVideo).toHaveJSProperty('src', new URL(secondPath, page.url()).href);
  await page.keyboard.press('Escape');
  for (const link of await page.locator('.dg-open, .ma-stills a').all()) {
    await link.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('video,img')).toHaveJSProperty(
      'src',
      new URL((await link.getAttribute('href'))!, page.url()).href,
    );
    await page.keyboard.press('Escape');
    await expect(link).toBeFocused();
  }
});
for (const lang of ['pt', 'en', 'es'] as const)
  test('operation frames, captions and playback · ' + lang, async ({ page }) => {
    await page.goto(href(lang, 'pizzaria'));
    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      for (const [id, count] of [
        ['tables', 5],
        ['kds', 2],
        ['cashier', 4],
        ['management', 1],
        ['idempotency', 1],
      ] as const) {
        const figures = page.locator('#' + id + ' .dg-grid figure');
        await expect(figures).toHaveCount(count);
        for (const f of await figures.all()) {
          const v = f.locator('video');
          await expect(v).toHaveAccessibleName(await f.locator('h3').innerText());
          await expect(v).toBeVisible();
          expect(await f.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        }
      }
      const toggle = page.locator('#tables .dg-toggle').first();
      await toggle.click();
      await expect(toggle).toHaveAttribute('data-playing', 'true');
      await page.locator('#results').scrollIntoViewIfNeeded();
      await expect(toggle).toHaveAttribute('data-playing', 'false');
    }
  });

import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { dictionary, languages } from '../../src/i18n';

for (const lang of languages)
  for (const theme of ['light', 'dark'] as const) {
    test('thumbnail scrolling · ' + lang + ' · ' + theme, async ({ page }) => {
      await seedTheme(page);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/' + lang + '/');
      for (const panel of await page.locator('.show-media').all()) {
        const row = panel.locator('.show-thumbs'),
          labels = dictionary[lang].showMedia;
        const next = panel.getByRole('button', { name: labels.scrollForward }),
          back = panel.getByRole('button', { name: labels.scrollBack });
        await expect(row).toHaveCSS('scrollbar-width', 'none');
        if (await panel.evaluate((el) => !!el.closest('.show-gabriel'))) {
          await expect(row.locator('[aria-pressed]')).toHaveCount(2);
          if (await row.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)) {
            await expect(panel.locator('.thumb-controls')).toHaveCount(0);
            continue;
          }
        }
        await expect(back).toBeDisabled();
        await expect(next).toBeEnabled();
        const before = (await panel.boundingBox())!.height;
        const selected = await row.locator('[aria-pressed=true]').innerText();
        await next.focus();
        await page.keyboard.press('Enter');
        await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
        await expect(back).toBeEnabled();
        for (
          let i = 0;
          i < 5 &&
          (await row.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft > 1));
          i++
        )
          await next.click();
        await expect(next).toBeDisabled();
        await expect(row.locator('[aria-pressed=true]')).toHaveText(selected);
        for (let i = 0; i < 5 && (await row.evaluate((el) => el.scrollLeft > 1)); i++)
          await back.click();
        await expect(back).toBeDisabled();
        expect((await panel.boundingBox())!.height).toBe(before);
      }
      for (const width of [320, 360, 390, 414, 441, 480, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        for (const panel of await page.locator('.show-media').all()) {
          const overflow = await panel
            .locator('.show-thumbs')
            .evaluate((el) => el.scrollWidth - el.clientWidth > 1);
          await expect(panel.locator('.thumb-controls')).toHaveCount(overflow ? 1 : 0);
          expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        }
      }
    });
  }

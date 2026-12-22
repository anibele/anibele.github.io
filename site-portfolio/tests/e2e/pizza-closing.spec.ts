import { test, expect } from '@playwright/test';
import { href } from '../../src/app/routes';
import { email, links } from '../../src/content/projects';
import { createRequire } from 'node:module';
import { seedTheme } from './theme-fixture';
const require = createRequire(import.meta.url);
for (const lang of ['pt', 'es', 'en'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test('pizza closing, layout and accessibility · ' + lang + ' ' + theme, async ({ page }) => {
      await seedTheme(page);
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(href(lang, 'pizzaria'));
      const ending = page.locator('#contact');
      for (const target of [links.linkedin, links.github, 'mailto:' + email]) {
        await expect(ending.locator('a[href="' + target + '"]').first()).toBeVisible();
      }
      for (const target of ['dg7', 'adogte', 'gabriel'] as const)
        await expect(page.locator('.dg-related a[href="' + href(lang, target) + '"]')).toHaveCount(
          1,
        );
      for (const width of [320, 360, 390, 414, 441, 480, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const grid = page.locator('.dg-related');
        const heights = await grid
          .locator('a')
          .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
        if (width >= 768) expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);
        expect(
          await page.locator('.maua').evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1);
      }
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const violations = await page.evaluate(async () =>
        (
          await (
            window as unknown as {
              axe: { run: (scope: string) => Promise<{ violations: { id: string }[] }> };
            }
          ).axe.run('.maua')
        ).violations.map((x) => x.id),
      );
      expect(violations).toEqual([]);
    });
  }
}
test('a library film takes over playback from an operational fragment', async ({ page }) => {
  await page.goto(href('pt', 'pizzaria'));
  const clip = page.locator('#management video').last();
  await page.locator('#management .dg-toggle').click();
  await expect.poll(() => clip.evaluate((v) => v.currentTime)).toBeGreaterThan(0);
  await page.locator('#demos .dg-toggle').last().click();
  await expect.poll(() => clip.evaluate((v) => v.paused)).toBe(true);
  await expect
    .poll(() =>
      page
        .locator('#demos video')
        .last()
        .evaluate((v) => v.currentTime),
    )
    .toBeGreaterThan(0);
});

import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
for (const size of ['desktop', 'mobile'])
  for (const theme of ['light', 'dark'] as const)
    test(size + ' ' + theme, async ({ page }) => {
      await page.setViewportSize(
        size === 'desktop' ? { width: 1440, height: 900 } : { width: 390, height: 844 },
      );
      await seedTheme(page);
      await page.emulateMedia({ colorScheme: theme });
      const stage = 'depois';
      const dir = 'verification/refinamento';
      mkdirSync(dir, { recursive: true });
      await page.goto('/pt');
      if (!process.env.SKIP_REVIEW_CAPTURES)
        for (const id of ['about', 'contact'])
          await page
            .locator('#' + id)
            .screenshot({ path: dir + '/' + stage + '-' + size + '-' + theme + '-' + id + '.png' });

      for (const lang of ['pt', 'en', 'es']) {
        await page.goto('/' + lang);
        const about = page.locator('#about');
        await expect(about.getByRole('tablist')).toHaveCount(0);
        const roles = about.locator('.career-list li');
        await expect(roles).toHaveCount(4);
        await expect(roles.last().locator('h4')).toContainText('Full Stack');
        const contactTop = () =>
          page.locator('#contact').evaluate((el) => el.getBoundingClientRect().top + scrollY);
        const before = await contactTop();
        await roles.last().scrollIntoViewIfNeeded();
        await expect(roles.last()).toBeVisible();
        await expect(about.locator('.about-study')).toContainText('2028');
        await expect(about.locator('.about-languages dt')).toHaveCount(3);
        expect(Math.abs((await contactTop()) - before)).toBeLessThanOrEqual(0.5);
        await expect(page.locator('#contact a.primary')).toHaveAttribute(
          'href',
          'mailto:gustavoanibele@gmail.com',
        );
        const mailLink = page.locator('#contact a.primary');
        await mailLink.evaluate((el) =>
          el.addEventListener(
            'click',
            (event) => {
              event.preventDefault();
              el.setAttribute('data-activated', el.getAttribute('href') || '');
            },
            { once: true },
          ),
        );
        await mailLink.focus();
        await page.keyboard.press('Enter');
        await expect(mailLink).toHaveAttribute('data-activated', 'mailto:gustavoanibele@gmail.com');
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.locator('#contact button').click();
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
          'gustavoanibele@gmail.com',
        );
        await page.evaluate(() =>
          Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }),
        );
        await page.locator('#contact button').click();
        await expect(page.locator('#contact').getByRole('status')).toContainText(/manual/i);
      }
    });

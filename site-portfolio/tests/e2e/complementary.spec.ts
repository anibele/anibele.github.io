import { test, expect } from '@playwright/test';
import { dictionary, languages } from '../../src/i18n';
import { href } from '../../src/app/routes';
import { links } from '../../src/content/projects';

for (const lang of languages) {
  test('complementary projects in static HTML · ' + lang, async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    const t = dictionary[lang];
    await page.goto(href(lang));
    await expect(page.locator('.private-work')).toContainText(t.complementary.privateBody);
    await expect(page.locator('.show-feature')).toHaveCount(3);
    await expect(page.locator('.show-secondary a[href*="gabriel"]')).toHaveCount(0);
    await page.locator('.show-gabriel a[href="' + href(lang, 'gabriel') + '"]').click();
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('Gabriel Conterato');
    await expect(page.locator('.gc-actions a').first()).toHaveAttribute('href', links.gabriel);
    await expect(page.locator('.gc-study > .quiet')).toHaveAttribute('href', href(lang) + '#work');
    await expect(page.locator('#telas [role="note"]')).toHaveCount(0);
    await expect(page.locator('.gc-art img')).toHaveCount(2);
    await expect(page.locator('.gc-stage video')).toHaveCount(3);
    await expect(page.locator('.gc-gallery video')).toHaveCount(3);
    await expect(page.locator('.gc-gallery img')).toHaveAttribute('src', '/media/gabriel/map.webp');
    for (const video of await page.locator('.gc-stage video, .gc-gallery video').all()) {
      await expect(video).toHaveAttribute('src', /^\/media\/gabriel\/.+\.mp4$/);
      await expect(video).toHaveAttribute('poster', /^\/media\/gabriel\/.+\.webp$/);
    }
    await page.locator('.dg-related a[href="' + href(lang, 'adogte') + '"]').click();
    await expect(page.locator('.ado-hero')).toContainText(t.socialBody);
    await expect(page.locator('.ado-line li')).toHaveCount(3);
    await expect(page.locator('.ado-line [aria-current="step"]')).toHaveCount(1);
    for (const project of ['gabriel', 'adogte'] as const) {
      await page.goto(href(lang, project));
      const discovery = page.locator('.dg-related a');
      await expect(discovery).toHaveCount(3);
      for (const target of ['dg7', 'pizzaria', 'adogte', 'gabriel'] as const) {
        if (target !== project) await expect(discovery.and(page.locator('a[href="' + href(lang, target) + '"]'))).toHaveCount(1);
      }
      await expect(page.locator('body#top')).toHaveCount(1);
      await expect(page.locator('#contact')).toBeVisible();
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        expect(await page.locator('.dg-study').evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
      }
    }
    await page.goto(href(lang, 'gabriel'));
    const next = lang === 'en' ? 'es' : 'en';
    await page.locator('a[hreflang="' + next + '"]').click();
    await expect(page).toHaveURL(new RegExp(href(next, 'gabriel') + '/?$'));
    await page.close();
  });
}

import { expect, test } from '@playwright/test';
import { href } from '../../src/app/routes';
import { links } from '../../src/content/projects';
import { dictionary, languages } from '../../src/i18n';

for (const lang of languages) {
  test('static showcase, destinations, images and layout · ' + lang, async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto('/' + lang + '/');
    const work = page.locator('#work');
    await expect(work.getByRole('heading', { level: 2 })).toHaveText(dictionary[lang].workTitle);
    await expect(work.locator('article h3')).toHaveText([
      'DG7 Imóveis',
      'Pizzaria Mauá',
      'Gabriel Conterato',
      'Adogte',
    ]);
    expect(
      await work.locator('a.show-link').evaluateAll((nodes) => nodes.map((el) => el.getAttribute('href'))),
    ).toEqual([
      href(lang, 'dg7'),
      links.dg7,
      href(lang, 'pizzaria'),
      href(lang, 'gabriel'),
      links.gabriel,
      href(lang, 'adogte'),
    ]);
    await expect(work.locator('.show-files a')).toHaveCount(7);
    await expect(work.getByRole('button')).toHaveCount(0);
    await expect(work.locator('.show-marks img')).toHaveCount(9);
    for (const img of await work.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0);
    }
    for (const width of [320, 360, 390, 414, 441, 480, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [index, article] of (await work.locator('.show-feature').all()).entries()) {
        const image = (await article.locator(index === 2 ? '.gabriel-wordmark' : 'figure').boundingBox())!;
        const copy = (await article.locator('.show-copy').boundingBox())!;
        expect(Math.min(image.x, copy.x)).toBeGreaterThanOrEqual(0);
        expect(Math.max(image.x + image.width, copy.x + copy.width)).toBeLessThanOrEqual(width);
        if (width <= 800) expect(image.y + image.height).toBeLessThanOrEqual(copy.y);
        else if (index % 2 === 0) expect(image.x + image.width).toBeLessThan(copy.x);
        else expect(copy.x + copy.width).toBeLessThan(image.x);
      }
    }
    await page.close();
  });
}

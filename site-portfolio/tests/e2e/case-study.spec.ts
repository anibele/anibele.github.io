import { test, expect } from '@playwright/test';
import { href } from '../../src/app/routes';
import { dictionary } from '../../src/i18n';
for (const id of ['dg7', 'pizzaria'] as const) {
  test('case navigation, recording selection and viewport · ' + id, async ({ page }) => {
    const mp4: string[] = [];
    page.on('request', (r) => {
      if (r.url().endsWith('.mp4')) mp4.push(r.url());
    });
    await page.goto(href('pt', id));
    await expect(page.locator('main h1')).toBeVisible();
    expect(mp4).toEqual([]);
    if (id === 'dg7') {
      await expect(page.locator('.dg-principles h4')).toHaveCount(7);
      await expect(page.locator('.dg-principles button, .eng-exercise, .eng-dialog')).toHaveCount(
        0,
      );
    }
    await page.goto(href('pt', id) + '#demos');
    await expect(page).toHaveURL(/#demos$/);
    if (id === 'pizzaria') {
      const tours = page.locator('#demos video');
      await expect(tours).toHaveCount(5);
      await page.locator('#demos .dg-toggle').first().click();
      await expect.poll(() => tours.first().evaluate((v) => v.paused)).toBe(false);
      await page.locator('#results').scrollIntoViewIfNeeded();
      await expect.poll(() => tours.first().evaluate((v) => v.paused)).toBe(true);
      for (const [i, key] of (['dg7', 'gabriel', 'adogte'] as const).entries())
        await expect(page.locator('.dg-related a').nth(i)).toHaveAttribute('href', href('pt', key));
    } else {
      await expect(page.locator('#features video')).toHaveCount(2);
      await expect(page.locator('#features video').first()).toHaveAccessibleName(dictionary.pt.showMedia.films.dg7[0]);
      await expect(page.locator('#demos h3')).toHaveCount(5);
      await expect(page.locator('.dg-related a')).toHaveCount(3);
      for (const key of ['pizzaria', 'adogte', 'gabriel'] as const) {
        await expect(page.locator('.dg-related a[href="' + href('pt', key) + '"]')).toHaveCount(1);
      }
    }
    for (const width of [320, 360, 390, 414, 441, 480, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page
          .locator('.dg-study')
          .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      ).toBe(true);
    }
  });
  test('static technical evidence · ' + id, async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto(href('es', id));
    await expect(page.locator('#quality, a[href="#quality"]')).toHaveCount(0);
    if (id === 'dg7') {
      await expect(page.locator('.dg-principles > li')).toHaveCount(3);
      const decisions = page.locator('.dg-principles h4');
      await expect(decisions).toHaveCount(7);
      for (const title of await decisions.all()) await expect(title).toBeVisible();
      await expect(page.locator('.dg-principles')).toContainText(
        dictionary.es.cases.dg7.decisions[0][1],
      );
      await expect(
        page.locator('.dg-principles :is(button, details), .eng-exercise, .eng-dialog'),
      ).toHaveCount(0);
    } else {
      await expect(page.locator('.dg-principles h4')).toHaveCount(9);
      await expect(page.locator('.ma-verdict')).toBeVisible();
      await expect(page.locator('.ma-lane li strong')).toHaveText([
        'Mesa 02',
        'Mesa 01',
        'Mesa 01',
        'Mesa 02',
      ]);
      await expect(page.locator('.ma-bottom button')).toBeHidden();
      await expect(page.locator('.dg-open')).toHaveCount(19);
    }
    await expect(
      page.locator(id === 'dg7' ? '#features video' : '#demos .dg-open'),
    ).toHaveCount(id === 'dg7' ? 2 : 5);
    await expect(page.locator('.case-index a')).toHaveCount(0);
    await page.close();
  });
}

test('pizza section anchors work without a case menu or hero demo action', async ({ page }) => {
  for (const section of ['overview', 'features', 'demos', 'engineering']) {
    await page.goto(href('pt', 'pizzaria') + '#' + section);
    await expect(page.locator('#' + section)).toBeInViewport();
  }
  await expect(page.locator('.case-index, .product-hero a[href="#demos"]')).toHaveCount(0);
});

test('film library keeps its geometry and waits for playback after each selection', async ({
  page,
}) => {
  await page.goto(href('pt', 'pizzaria'));
  const library = page.locator('#demos');
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const before = (await library.boundingBox())!.height;
    for (const option of await library.locator('figure').all()) {
      await option.scrollIntoViewIfNeeded();
      const video = option.locator('video');
      await expect(video).toHaveAccessibleName(await option.locator('h3').innerText());
      expect(await video.evaluate((v) => v.paused)).toBe(true);
      await expect(video).toHaveAttribute('poster', /webp$/);
      await option.locator('.dg-toggle').click();
      await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(0);
      await option.locator('.dg-toggle').click();
      expect(Math.abs((await library.boundingBox())!.height - before)).toBeLessThan(1);
    }
  }
});

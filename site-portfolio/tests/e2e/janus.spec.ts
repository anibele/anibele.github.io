import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { dictionary, languages } from '../../src/i18n';

for (const lang of languages)
  test('JANUS localized opening and responsive mesh · ' + lang, async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await seedTheme(page);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto('/' + lang + '/');
      const hero = page.locator('.janus');
      await expect(hero.locator('h1')).toHaveText(dictionary[lang].janus.identity);
      await expect(hero.locator('.janus-reflection')).toHaveText(dictionary[lang].janus.reflection);
      for (const width of [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await hero.evaluate((el) => {
            const img = el.querySelector('img')!,
              mesh = el.querySelector('.mesh')!;
            const a = img.getBoundingClientRect(),
              b = mesh.getBoundingClientRect();
            return (
              img.naturalWidth > 0 &&
              a.width === b.width &&
              a.height === b.height &&
              document.documentElement.scrollWidth <= innerWidth
            );
          }),
        ).toBe(true);
      }
      await expect(hero.locator('.link').first()).toHaveCSS('stroke-dashoffset', '0px');
      await expect(hero.locator('a').first()).toHaveAttribute('href', '#work');
      await expect(hero.locator('a').last()).toHaveAttribute('href', '#contact');
    }
  });
test('visible mesh cycles without scrolling and suspends outside the viewport', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' });
  await page.goto('/pt');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const stage = page.locator('.janus-stage');
  await expect(stage).toHaveAttribute('data-moving', 'true');
  const samples = await stage.evaluate((el) => {
    const mesh = el.querySelector('.mesh')!;
    const anim = mesh.getAnimations()[0];
    const state = anim.playState;
    anim.pause();
    const values = [1000, 3500, 6500, 10500, 13000].map((time) => {
      anim.currentTime = time;
      return Number(getComputedStyle(mesh).getPropertyValue('--janus-progress'));
    });
    anim.play();
    return { state, values };
  });
  expect(samples.state).toBe('running');
  expect(samples.values[0]).toBe(0);
  expect(samples.values[2]).toBe(1);
  expect(samples.values[4]).toBe(0);
  for (const n of [1, 3]) {
    expect(samples.values[n]).toBeGreaterThan(0);
    expect(samples.values[n]).toBeLessThan(1);
  }
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(stage.locator('.mesh')).toHaveCSS('animation-play-state', 'paused');
  await page.locator('.theme').click();
  await page.goto('/en/projetos/dg7-imoveis/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('temporal fragments stay within the stage and overlap in time', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const lang of languages) {
    await page.goto('/' + lang + '/');
    const hero = page.locator('.janus');
    await expect(hero.locator('.janus-past,.janus-future')).toHaveCount(0);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      for (const width of [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await hero.locator('.janus-fragments').isVisible()).toBe(width >= 1024);
        const overflow = await hero.evaluate((el) => el.scrollWidth - el.clientWidth);
        expect(overflow, lang + ' ' + theme + ' ' + width).toBeLessThanOrEqual(1);
      }
    }
  }
  for (const [selector, duration] of [
    ['.legacy-fragment', 14],
    ['.future-fragment', 17],
  ] as const) {
    const paths = page.locator(selector);
    await expect(paths).toHaveCount(8);
    const counts = await paths.evaluateAll((els, seconds) => {
      const animations = els.map((el) => el.getAnimations()[0]);
      const counts = [];
      for (let i = 0; i < 80; i++) {
        for (const animation of animations) {
          animation.pause();
          animation.currentTime = (seconds * 1000 * i) / 80;
        }
        counts.push(els.filter((el) => Number(getComputedStyle(el).opacity) > 0.1).length);
      }
      return counts;
    }, duration);
    expect(Math.min(...counts)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...counts)).toBeLessThanOrEqual(4);
    await expect(paths.first()).toHaveCSS('animation-duration', duration + 's');
  }
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('.legacy-fragment').first()).toHaveCSS(
    'animation-play-state',
    'paused',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.janus-fragments')).toBeHidden();
});

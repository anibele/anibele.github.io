import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dictionary, languages, htmlLanguage } from '../../src/i18n';
import { href, metadata } from '../../src/app/routes';
const screenDir = 'verification/screenshots';
for (const lang of languages) {
  for (const theme of ['light', 'dark'] as const) {
    test(
      lang + ' ' + theme + ' · rotas, metadados, preferências e mídias',
      async ({ page, request }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => {
          if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text());
        });
        page.on('response', (r) => {
          if (r.status() >= 400 && !r.url().endsWith('/404'))
            errors.push(r.status() + ' ' + r.url());
        });
        await seedTheme(page);
        await page.emulateMedia({ colorScheme: theme });
        for (const id of ['home', 'dg7', 'pizzaria', 'adogte', 'gabriel', 'missing'] as const) {
          const path = href(lang, id),
            res = await page.goto(path);
          expect(res?.status()).toBe(id === 'missing' ? 404 : 200);
          expect(await res!.text()).toContain('<h1>');
          await expect(page.locator('html')).toHaveAttribute('lang', htmlLanguage(lang));
          await expect(page).toHaveTitle(metadata(lang, id).title);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await page.locator('.theme').click();
          await page.reload();
          await expect(page.locator('html')).toHaveAttribute(
            'data-theme',
            theme === 'light' ? 'dark' : 'light',
          );
          await page.locator('.theme').click();
          if (id === 'dg7' || id === 'pizzaria') {
            const viewer = page.getByRole('dialog');
            const open = page.locator(id === 'pizzaria' ? '.dg-open' : '.show-media-tool').first();
            await open.click();
            await expect(viewer).toBeVisible();
            if (id === 'pizzaria')
              await expect(viewer.locator('video[controls]')).toHaveAttribute(
                'src',
                /ciclo-do-pedido.mp4/,
              );
            else {
              await page.keyboard.press('ArrowRight');
              await expect(viewer.locator('img')).toHaveAttribute(
                'alt',
                dictionary[lang].cases[id].images[4],
              );
            }
            await page.keyboard.press('Escape');
            await expect(viewer).not.toBeVisible();
            await expect(open).toBeFocused();
            if (id === 'pizzaria') {
              const clips = page.locator('.dg-frame video');
              await expect(clips).toHaveCount(19);
              for (const clip of await clips.all()) {
                await expect(clip).toHaveAttribute('preload', 'none');
                expect(
                  (
                    await request.get((await clip.getAttribute('src'))!, {
                      headers: { Range: 'bytes=0-63' },
                    })
                  ).status(),
                ).toBe(206);
                expect((await request.head((await clip.getAttribute('poster'))!)).ok()).toBe(true);
              }
            }
            for (const choice of await page.locator('.case-film-option button').all()) {
              await choice.click();
              const video = page.locator('.case-films video');
              await expect(video).toHaveAttribute('preload', 'none');
              expect(await video.evaluate((el) => el.autoplay)).toBe(false);
              const response = await request.get(
                (await video.locator('source').getAttribute('src'))!,
                { headers: { Range: 'bytes=0-63' } },
              );
              expect(response.status()).toBe(206);
              expect((await request.head((await video.getAttribute('poster'))!)).ok()).toBe(true);
            }
            for (const img of await page.locator('main img:visible').all()) {
              await img.scrollIntoViewIfNeeded();
              await expect
                .poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth))
                .toBeGreaterThan(0);
              const alt = await img.getAttribute('alt');
              if (alt === '') {
                expect((await img.locator('..').innerText()).trim()).not.toBe('');
              } else expect(alt).toBeTruthy();
            }
          }
        }
        expect(errors).toEqual([]);
      },
    );
  }
}
test('URL explícita, raiz, âncora, teclado e 404', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/pt$/);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.goto('/en/projetos/adogte');
  await page.locator('a[hreflang=es]').click();
  await expect(page).toHaveURL(/\/es\/projetos\/adogte$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/es$/);
  await page.goto('/pt#about');
  await page.locator('a[hreflang=en]').click();
  await expect(page).toHaveURL(/\/en#about$/);
  const response = await page.goto('/es/nao-existe');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText(dictionary.es.notFound);
});
test('storage bloqueado', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage disabled');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
for (const width of [320, 390, 768, 1440, 1920]) {
  test('largura ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const lang of languages)
      for (const id of ['home', 'dg7', 'pizzaria', 'adogte', 'gabriel', 'missing'] as const) {
        await page.goto(href(lang, id));
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
      }
  });
}
test('reprodução sob demanda e registros visuais', async ({ page }) => {
  await page.goto('/pt/projetos/pizzaria-maua');
  const video = page.locator('#demos video').first();
  await expect.poll(() => video.evaluate((el) => el.networkState)).not.toBe(2);
  await page.locator('#demos .dg-toggle').first().click();
  await expect.poll(() => video.evaluate((el) => el.muted)).toBe(true);
  await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
  mkdirSync(screenDir, { recursive: true });
  for (const [format, w, h] of [
    ['desktop', 1440, 900],
    ['mobile', 390, 844],
  ] as const) {
    await page.setViewportSize({ width: w, height: h });
    for (const color of ['light', 'dark'] as const) {
      await seedTheme(page);
      await page.emulateMedia({ colorScheme: color });
      await page.goto('/pt');
      await page.evaluate(async () => {
        for (const i of document.images) {
          i.loading = 'eager';
          await i.decode();
        }
      });
      if (!process.env.SKIP_REVIEW_CAPTURES)
        await page.screenshot({
          path: screenDir + '/' + format + '-' + color + '.png',
          fullPage: true,
        });
    }
  }
});

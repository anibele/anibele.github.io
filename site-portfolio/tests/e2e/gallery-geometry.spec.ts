import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { languages } from '../../src/i18n';

for (const lang of languages)
  for (const theme of ['light', 'dark'] as const) {
    test('gallery geometry · ' + lang + ' · ' + theme, async ({ page }) => {
      test.setTimeout(180000);
      await seedTheme(page);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      let maximum = 0;
      for (const route of ['', 'projetos/dg7-imoveis', 'projetos/pizzaria-maua']) {
        await page.goto('/' + lang + '/' + route);
        await page
          .locator(
            route.endsWith('maua') ? '.dg-frame' : route ? '#features video' : '.show-thumbs',
          )
          .first()
          .waitFor();
        for (const width of [320, 360, 390, 414, 441, 480, 768, 1024, 1440, 1920]) {
          await page.setViewportSize({ width, height: 900 });
          for (const enlarged of width === 390 ? [false, true] : [false]) {
            await page.evaluate(
              (enlarge) => (document.documentElement.style.fontSize = enlarge ? '200%' : ''),
              enlarged,
            );
            if (route.endsWith('maua')) {
              const panels = page.locator('.dg-grid figure');
              await expect(panels).toHaveCount(19);
              const delta = await panels.evaluateAll(async (panels) => {
                const read = () =>
                  panels.flatMap((el) => [
                    el.getBoundingClientRect().top,
                    el.getBoundingClientRect().height,
                  ]);
                const start = read();
                await new Promise((r) => requestAnimationFrame(r));
                return Math.max(
                  ...read().map((v, i) => Math.abs(v - start[i])),
                  ...panels.map((p) => p.scrollWidth - p.clientWidth),
                  ...panels.map(
                    (p) =>
                      p.getBoundingClientRect().top -
                      p.querySelector('.dg-window')!.getBoundingClientRect().top,
                  ),
                );
              });
              expect(delta, route + ' ' + width).toBeLessThanOrEqual(1);
              maximum = Math.max(delta, maximum);
              continue;
            }
            if (route.endsWith('dg7-imoveis')) {
              const panels = page.locator('#features .dg-grid figure');
              await expect(panels).toHaveCount(2);
              for (const panel of await panels.all()) {
                await expect(panel.locator('video[controls]')).toBeVisible();
                const overflow = await panel.evaluate(
                  (item) => item.scrollWidth - item.clientWidth,
                );
                expect(overflow, route + ' ' + width).toBeLessThanOrEqual(1);
                maximum = Math.max(overflow, maximum);
              }
              continue;
            }
            const result = await page.locator('figure.show-media').evaluateAll(async (figures) => {
              let delta = 0,
                clipped = false;
              for (const panel of figures) {
                const row = panel.querySelector('.show-thumbs')!;
                const buttons = Array.from(row.querySelectorAll('button'));
                const sibling =
                  panel.parentElement!.querySelector('.show-copy') ||
                  panel.parentElement!.nextElementSibling!;
                const read = () => [
                  panel.getBoundingClientRect().height,
                  row.getBoundingClientRect().top - panel.getBoundingClientRect().top,
                  sibling.getBoundingClientRect().top + scrollY,
                  ...buttons.flatMap((b) => [b.offsetWidth, b.offsetHeight]),
                ];
                const baseline = read();
                for (const button of buttons) {
                  button.click();
                  await new Promise<void>((r) => requestAnimationFrame(() => r()));
                  const current = read();
                  delta = Math.max(delta, ...current.map((v, i) => Math.abs(v - baseline[i])));
                  for (const b of buttons) {
                    const label = b.querySelector('span')!,
                      box = b.getBoundingClientRect(),
                      text = label.getBoundingClientRect();
                    delta = Math.max(
                      delta,
                      Math.abs(box.width - buttons[0].getBoundingClientRect().width),
                      Math.abs(box.height - buttons[0].getBoundingClientRect().height),
                    );
                    clipped ||=
                      text.bottom > box.bottom + 1 ||
                      text.width > box.width + 1 ||
                      label.scrollWidth > label.clientWidth + 1;
                  }
                  const active = panel.querySelector('figcaption [aria-hidden="false"]')!;
                  clipped ||=
                    active.scrollHeight > active.clientHeight + 1 ||
                    active.scrollWidth > active.clientWidth + 1;
                }
              }
              return { delta, clipped };
            });
            expect(result.clipped, route + ' ' + width).toBe(false);
            expect(result.delta, route + ' ' + width).toBeLessThanOrEqual(1);
            maximum = Math.max(maximum, result.delta);
          }
        }
      }
      console.log(lang, theme, 'max delta (CSS px)', maximum);
    });
  }

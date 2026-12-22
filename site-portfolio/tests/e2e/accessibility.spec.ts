import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import type { AxeStatic } from 'axe-core';
const require = createRequire(import.meta.url);
for (const theme of ['light', 'dark'] as const) {
  test('acessibilidade automática e contraste · ' + theme, async ({ page }) => {
    await seedTheme(page);
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const url of [
      '/pt',
      '/en/projetos/dg7-imoveis',
      '/es/projetos/pizzaria-maua',
      '/pt/projetos/adogte',
      '/es/projetos/gabriel-conterato',
      '/en/404',
    ]) {
      await page.goto(url);
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const issues = await page.evaluate(async () => {
        const axe = (window as Window & { axe: AxeStatic }).axe;
        const result = await axe.run(document, {
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
          },
        });
        return result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }));
      });
      expect(issues, url).toEqual([]);
      expect(
        await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
      ).not.toBe('smooth');
    }
  });
}

import { seedTheme } from './theme-fixture';
import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import type { AxeStatic } from 'axe-core';
import { workflows } from '../../src/content/workflows';
const require = createRequire(import.meta.url);
for (const theme of ['light', 'dark'] as const)
  test('workflow grid, details, focus and axe · ' + theme, async ({ page }) => {
    await seedTheme(page);
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/pt/#architecture');
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const audit = async () =>
      expect(
        await page.evaluate(async () =>
          (await (window as Window & { axe: AxeStatic }).axe.run(document)).violations.map(
            (v) => v.id,
          ),
        ),
      ).toEqual([]);
    for (const project of ['pizzaria', 'dg7'] as const) {
      const demo = page.locator('#architecture-' + project),
        launch = demo.locator('button.wf-launch');
      await launch.focus();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog');
      await expect(dialog.locator('h3')).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(dialog.locator('[data-process]').last()).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(dialog.locator('.wf-bar button')).toBeFocused();
      expect(
        await dialog
          .locator('[data-process]')
          .evaluateAll((btns) => btns.map((b) => b.getAttribute('data-process'))),
      ).toEqual(workflows[project].map((c) => c.id));
      await audit();
      const first = dialog.locator('[data-process]').first();
      await first.click();
      await expect(dialog.locator('.wf-detail')).toBeVisible();
      await audit();
      await dialog.getByRole('button', { name: 'Voltar aos processos' }).click();
      await expect(first).toBeFocused();
      const names = await dialog.locator('[data-process] strong').allTextContents();
      await first.click();
      for (const [index, name] of names.entries()) {
        await expect(dialog.locator('h3')).toHaveText(name);
        await expect(dialog.locator('h3')).toBeFocused();
        expect(await dialog.evaluate((el) => el.scrollTop)).toBe(0);
        const next = dialog.getByRole('button', { name: 'Próximo fluxo' });
        if (index < names.length - 1) await next.click();
        else await expect(next).toHaveCount(0);
      }
      await dialog.getByRole('button', { name: 'Voltar aos processos' }).click();
      await expect(dialog.locator('[data-process]').last()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(launch).toBeFocused();
    }
  });
test('both visible clocks suspend; closing respects manual pause', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1600 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/en/#architecture');
  const panels = page.locator('.architecture-player'),
    logs = panels.locator('.console-lines');
  for (const log of await logs.all())
    await expect(log.locator('.console-operation').first()).toBeVisible();
  const pause = panels.first().locator('.console-bar button');
  await pause.click();
  await page.locator('#architecture-dg7 button.wf-launch').click();
  const frozen = await logs.allTextContents();
  await page.waitForTimeout(1800);
  expect(await logs.allTextContents()).toEqual(frozen);
  await page.keyboard.press('Escape');
  await expect.poll(() => logs.last().textContent()).not.toBe(frozen[1]);
  expect(await logs.first().textContent()).toBe(frozen[0]);
  await expect(pause).toHaveAccessibleName(/Resume/);
  await pause.click();
  await expect.poll(() => logs.first().textContent()).not.toBe(frozen[0]);
});
for (const lang of ['pt', 'es', 'en']) {
  test('architecture action layout · ' + lang, async ({ page }) => {
    await page.goto('/' + lang + '/#architecture');
    for (const width of [320, 360, 390, 414, 441, 480, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      for (const row of await page.locator('.arch-bottom').all()) {
        const launch = row.locator('button.wf-launch');
        await expect(launch).toBeVisible();
        const left = (await launch.boundingBox())!;
        const right = (await row.getByRole('link').boundingBox())!;
        expect(left.x).toBeGreaterThanOrEqual(0);
        expect(right.x + right.width).toBeLessThanOrEqual(width);
        expect(left.height).toBe(right.height);
        if (width >= 768) expect(left.y).toBe(right.y);
        if (left.y === right.y) expect(left.x + left.width).toBeLessThan(right.x);
        else expect(left.y + left.height).toBeLessThan(right.y);
      }
    }
  });
}


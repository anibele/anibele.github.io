import { test, expect } from '@playwright/test';
import { href } from '../../src/app/routes';
import { maua } from '../../src/content/maua';
for (const lang of ['pt', 'en', 'es'] as const) {
  test('engineering, kitchen arrival, keyboard and replay ' + lang, async ({ page }) => {
    const c = maua[lang];
    await page.goto(href(lang, 'pizzaria'));
    await expect(page.locator('.ma-flow ol li')).toHaveCount(8);
    await expect(page.locator('.ma-flow code')).toHaveText('GET /pedidos/cozinha');
    await expect(page.locator('.dg-principles h4')).toHaveText([...c.choices]);
    await expect(page.locator('.eng-dialog,.eng-grid button,.maua details')).toHaveCount(0);
    const board = page.locator('.ma-board');
    await expect(board.locator('button')).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: lang === 'pt' ? 390 : 1280, height: 900 });
    await board.scrollIntoViewIfNeeded();
    await expect(board).toHaveAttribute('data-entered', '');
    const arrival = board.locator('[data-table="2"]').first();
    await expect(arrival).toHaveCSS('opacity', '0');
    const height = (await board.boundingBox())!.height;
    await expect(board.locator('.ma-verdict')).toHaveCSS('opacity', '1');
    await expect(board.locator('li strong')).toHaveText(
      [2, 1, 1, 2].map((n) => c.roles[0] + ' 0' + n),
    );
    await board.locator('button').focus();
    await page.keyboard.press('Enter');
    await expect(arrival).toHaveCSS('opacity', '0');
    await page.locator('#engineering').scrollIntoViewIfNeeded();
    await expect(page.locator('.ma-flow')).toHaveAttribute('data-entered', '');
    await expect(board.locator('.ma-verdict')).toHaveCSS('opacity', '1');
    expect((await board.boundingBox())!.height).toBe(height);
    await expect(page.locator('.project-reflection-text')).toHaveText(c.reflection);
  });
}

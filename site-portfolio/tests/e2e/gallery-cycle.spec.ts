import { expect, test } from '@playwright/test';
for (const [slug, count] of [
  ['dg7-imoveis', 4],
  ['pizzaria-maua', 3],
] as const) {
  test('automatic gallery completes real recording · ' + slug, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(slug === 'dg7-imoveis' ? '/pt/#work' : '/pt/projetos/' + slug + '/');
    const showcase = page.locator('.show-dg7');
    const stage = showcase.locator('.show-stage'),
      buttons = showcase.locator('.show-thumbs button');
    if (slug === 'pizzaria-maua') {
      const video = page.locator('#features video');
      await video.scrollIntoViewIfNeeded();
      await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(0);
      await expect.poll(() => video.evaluate((v) => v.ended), { timeout: 26000 }).toBe(true);
      expect(
        await video.evaluate(
          (v) => v.muted && Math.abs(v.currentTime - v.duration) < 0.1 && v.duration > 15,
        ),
      ).toBe(true);
      const open = page.locator('#features .dg-open');
      await open.click();
      await page.keyboard.press('Escape');
      await expect(open).toBeFocused();
      return;
    }
    await stage.scrollIntoViewIfNeeded();
    for (let i = 0; i < count; i++) {
      await expect(buttons.nth(i)).toHaveAttribute('aria-pressed', 'true', {
        timeout: 3500,
      });
    }
    await expect(buttons.last()).toHaveAttribute('aria-pressed', 'true', { timeout: 11000 });
    const video = stage.locator('.gallery-layer[aria-hidden=false] video');
    await expect(video).toBeVisible({ timeout: 3500 });
    const completed = video.evaluate(
      (v) =>
        new Promise<{ duration: number; time: number; muted: boolean }>((resolve) =>
          v.addEventListener(
            'ended',
            () => resolve({ duration: v.duration, time: v.currentTime, muted: v.muted }),
            { once: true },
          ),
        ),
    );
    await expect(buttons.last()).toHaveAttribute('aria-pressed', 'true');
    const result = await completed;
    expect(result.duration).toBeGreaterThan(2);
    expect(result.time).toBeCloseTo(result.duration, 1);
    expect(result.muted).toBe(true);
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');
    await stage.locator('button').click();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(2300);
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');
  });
}
test('reserved choices survive modal close and visibility changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/en/');
  const dg = page.locator('.show-dg7'),
    pizza = page.locator('.show-pizzaria');
  await dg.locator('.show-actions button').click();
  await page.keyboard.press('Escape');
  const kept = await dg.locator('.show-thumbs [aria-pressed=true]').innerText();
  await dg.locator('.show-stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2400);
  await expect(dg.locator('.show-thumbs [aria-pressed=true]')).toHaveText(kept);
  await pizza.locator('.show-stage').scrollIntoViewIfNeeded();
  await expect(pizza.locator('.show-thumbs button').nth(1)).toHaveAttribute(
    'aria-pressed',
    'true',
    { timeout: 11000 },
  );
  const manual = pizza.locator('.show-thumbs button').nth(3);
  await manual.click();
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await pizza.locator('.show-stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2300);
  await expect(manual).toHaveAttribute('aria-pressed', 'true');
});

import { expect, test } from '@playwright/test';

test('independent selections, enlarged photos, keyboard and demand-loaded films', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp4')) requests.push(r.url());
  });
  await page.goto('/pt/#work');
  const dg = page.locator('.show-dg7'),
    pizza = page.locator('.show-pizzaria');
  await dg.locator('.show-thumbs button').nth(1).click();
  await expect(pizza.locator('figcaption')).toContainText('Mesa');
  const zoom = dg.locator('.show-media-tool');
  await zoom.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Filtros');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('Ficha');
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button').last()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  expect(requests).toEqual([]);
  for (const project of [dg, pizza]) {
    const watch = project.locator('.show-actions button');
    await watch.click();
    const video = dialog.locator('video');
    const first = await video.elementHandle();
    await video.evaluate((v) => v.play());
    await dialog.locator('.show-picks button').last().click();
    await expect.poll(() => first!.evaluate((v) => v.paused)).toBe(true);
    await expect(video).toHaveAttribute('src', project === dg ? /mobile/ : /gerencia-desktop/);
    await video.evaluate((v) => v.play());
    const second = await video.elementHandle();
    await page.keyboard.press('Escape');
    await expect.poll(() => second!.evaluate((v) => v.paused)).toBe(true);
    await expect(watch).toBeFocused();
  }
});
test('preview honors motion, visibility, dialog and expanded playback', async ({ page }) => {
  await page.goto('/en/#work');
  const dg = page.locator('.show-dg7');
  await dg.locator('.show-thumbs button').last().click();
  const video = dg.locator('.show-stage video'),
    paused = () => video.evaluate((v) => v.paused);
  expect(await paused()).toBe(true);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await video.scrollIntoViewIfNeeded();
  await expect.poll(paused).toBe(false);
  await dg.locator('.show-actions button').click();
  await expect.poll(paused).toBe(true);
  await page.keyboard.press('Escape');
  await video.scrollIntoViewIfNeeded();
  await expect.poll(paused).toBe(false);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect.poll(paused).toBe(true);
  await video.scrollIntoViewIfNeeded();
  await expect.poll(paused).toBe(false);
  await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(1);
  const time = await video.evaluate((v) => v.currentTime);
  await dg.locator('.show-media-tool').click();
  const expanded = page.getByRole('dialog').locator('video[controls]');
  await expect.poll(paused).toBe(true);
  await expect
    .poll(() => expanded.evaluate((v) => v.currentTime))
    .toBeGreaterThanOrEqual(time - 0.1);
  await expect.poll(() => expanded.evaluate((v) => v.paused)).toBe(false);
  const handle = await expanded.elementHandle();
  await page.keyboard.press('Escape');
  await expect.poll(() => handle!.evaluate((v) => v.paused)).toBe(true);
  await expect(dg.locator('.show-media-tool')).toBeFocused();
  await expect(dg.locator('.show-thumbs button').last()).toHaveAttribute('aria-pressed', 'true');
});

test('selection waits for the surface and uses the shared transition duration', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/en/#work');
  const showcase = page.locator('.show-dg7');
  const stage = showcase.locator('.show-stage');
  const thumbs = showcase.locator('.show-thumbs button');
  await stage.locator('button').focus();
  await page.waitForTimeout(2200);
  await expect(thumbs.first()).toHaveAttribute('aria-pressed', 'true');
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*.webp', async (route) => {
    await gate;
    await route.continue();
  });
  await thumbs.nth(1).click();
  await expect(stage.locator('.gallery-layer[data-visible=true] img').first()).toBeVisible();
  const marker = showcase.locator('.thumb-marker');
  expect(await marker.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0.3s');
  release();
  await thumbs.nth(2).click();
  await expect(stage.locator('.gallery-layer')).toHaveCount(1);
  expect(
    await stage.locator('.gallery-layer').evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe('0.3s');
  await expect(thumbs.nth(2)).toHaveAttribute('aria-pressed', 'true');
});

test('enlarging the automatic preview hands off playback and permanently stops rotation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/#work');
  const showcase = page.locator('.show-dg7');
  const stage = showcase.locator('.show-stage');
  await stage.scrollIntoViewIfNeeded();
  const inline = stage.locator('video');
  await expect(inline).toBeVisible({ timeout: 14000 });
  await expect.poll(() => inline.evaluate((v) => v.currentTime)).toBeGreaterThan(0.5);
  await stage.getByRole('button').click();
  const expanded = page.getByRole('dialog').locator('video');
  await expect.poll(() => expanded.evaluate((v) => v.currentTime)).toBeGreaterThan(0.5);
  expect(await inline.evaluate((v) => v.paused)).toBe(true);
  await page.keyboard.press('Escape');
  await stage.getByRole('button').blur();
  await page.mouse.move(0, 0);
  await inline.evaluate((v) => {
    v.currentTime = v.duration - 0.2;
  });
  await expect.poll(() => inline.evaluate((v) => v.currentTime < 2 && !v.paused)).toBe(true);
  await page.waitForTimeout(2200);
  await expect(showcase.locator('.show-thumbs button').last()).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

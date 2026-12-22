import { href } from '../../src/app/routes';
import type { CaseId } from '../../src/content/projects';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { dictionary, languages } from '../../src/i18n';
test('localized static logs and all transcripts without remote requests', async ({ page }) => {
  await page.route(/^http:\/\/127\.0\.0\.1:4176\/(pt|en|es)\/?(?:[?#].*)?$/, async (route) => {
    const path = new URL(route.request().url()).pathname.slice(1);
    await route.fulfill({
      path: resolve('dist', path, 'index.html'),
      contentType: 'text/html; charset=utf-8',
    });
  });
  const remote: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).hostname !== '127.0.0.1') remote.push(new URL(r.url()).origin);
  });
  await page.goto('/pt/#architecture');
  for (const lang of languages) {
    await page.locator('.locales a[hreflang="' + (lang === 'pt' ? 'pt-BR' : lang) + '"]').click();
    for (const [i, project] of ['pizzaria', 'dg7'].entries()) {
      const demo = page.locator('#architecture-' + project);
      await expect(demo.locator('.console-prompt')).toHaveText(
        '$ ' + dictionary[lang].console.commands[i * 9],
      );
      await expect(demo.locator('.arch-svg circle')).toHaveCount(0);
      const actions = demo.locator('.architecture-player + .arch-bottom');
      await expect(actions.getByRole('link')).toHaveAttribute(
        'href',
        href(lang, project as CaseId),
      );
      await expect(demo.locator('.console-lines')).toHaveCSS('scrollbar-width', 'none');
      await expect(demo.locator('.console-notice')).toHaveCount(0);
      await expect(demo.locator('.console-bar')).toContainText('demo');
      await actions.locator('button.wf-launch').click();
      const dialog = demo.getByRole('dialog');
      let steps = 0;
      for (const card of await dialog.locator('[data-process]').all()) {
        await card.click();
        steps += await dialog.locator('.wf-detail li:visible').count();
        await dialog.getByRole('button', { name: dictionary[lang].workflows.back }).click();
      }
      expect(steps).toBe(i ? 12 : 8);
      await page.keyboard.press('Escape');
    }
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const id of ['pizzaria', 'dg7']) {
    const panel = page.locator('#architecture-' + id);
    await panel.locator('.arch-panels').scrollIntoViewIfNeeded();
    await expect(panel.locator('.console-operation').first()).toBeVisible();
  }
  expect(remote).toEqual([]);
});
test('automatic cycles scroll internally, suspend, resume and preserve both clocks', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/en/#architecture');
  const pizza = page.locator('#architecture-pizzaria'),
    dg = page.locator('#architecture-dg7');
  const log = pizza.locator('.console-lines');
  await pizza.locator('.arch-panels').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await page.waitForFunction(() =>
    document.querySelector('#architecture-pizzaria [data-edge="api-web"][data-active=true]'),
  );
  await expect(log).toContainText('Active menu retrieved');
  await expect(pizza.locator('[data-edge="api-web"]')).toHaveAttribute('data-active', 'true');
  const button = pizza.locator('.console-bar button');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAccessibleName(/Resume/);
  const text = await log.innerText();
  await dg.locator('.arch-panels').scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  await page.clock.runFor(2500);
  expect(await log.innerText()).toBe(text);
  await expect(dg.locator('.console-result,.console-info').first()).toBeVisible();
  await pizza.locator('.arch-panels').scrollIntoViewIfNeeded();
  await page.clock.runFor(700);
  expect(await log.innerText()).toBe(text);
  await button.click();
  await page.clock.runFor(1700);
  expect(await log.innerText()).not.toBe(text);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(150);
  const off = await log.innerText();
  await page.clock.runFor(2200);
  expect(await log.innerText()).toBe(off);
  await pizza.locator('.arch-panels').scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(100);
  const hidden = await log.innerText();
  await page.clock.runFor(2400);
  expect(await log.innerText()).toBe(hidden);
  await page.evaluate(() => {
    delete (document as Partial<Document>).hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const y = await page.evaluate(() => scrollY),
    height = (await pizza.locator('.arch-panels').boundingBox())!.height;
  await page.clock.runFor(
    Number(await pizza.locator('.architecture-player').getAttribute('data-duration')),
  );
  await expect(pizza.locator('.console-separator')).toHaveCount(1);
  expect(await log.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  expect((await pizza.locator('.arch-panels').boundingBox())!.height).toBe(height);
  await button.click();
  const bottom = await log.evaluate(el => el.scrollTop);
  await log.hover();
  await page.mouse.wheel(0, -160);
  await expect.poll(() => log.evaluate(el => el.scrollTop)).toBeLessThan(bottom);
  const beforeTheme = await log.innerText();
  await page.locator('.theme').click();
  expect(await log.innerText()).toBe(beforeTheme);
});
test('static HTML exposes both full transcripts without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false }),
    page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4176/es/');
  await expect(page.locator('#architecture article h3')).toHaveText([
    'Pizzaria Mauá',
    'DG7 Imóveis',
  ]);
  for (const s of await page.locator('.wf-fallback summary').all()) await s.click();
  await expect(page.locator('.wf-fallback li:visible')).toHaveCount(20);
  await ctx.close();
});
test('unmount releases the active playback interval', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const active = new Set<number>(),
      start = window.setInterval.bind(window),
      clear = window.clearInterval.bind(window);
    window.setInterval = (fn, ms, ...args) => {
      const id = start(fn, ms, ...args);
      if (ms === 44) active.add(id);
      return id;
    };
    window.clearInterval = (id) => {
      active.delete(Number(id));
      clear(id);
    };
    Object.defineProperty(window, 'activePlaybackIntervals', { get: () => active.size });
  });
  await page.goto('/en/#architecture-pizzaria');
  const timers = () => page.evaluate(() => Reflect.get(window, 'activePlaybackIntervals'));
  await expect.poll(timers).toBeGreaterThan(0);
  await page.evaluate(() => {
    history.pushState(null, '', '/en/projetos/adogte');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page.locator('.architecture-player')).toHaveCount(0);
  await expect.poll(timers).toBe(0);
});



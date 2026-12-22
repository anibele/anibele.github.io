import { test, expect } from '@playwright/test';
import { courses, learningTools } from '../../src/content/learning';
import { dictionary, languages } from '../../src/i18n';

for (const lang of languages)
  test('learning section with reduced motion · ' + lang, async ({ page }) => {
    const copy = dictionary[lang].learning;
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/' + lang + '/#learning');
    const region = page.getByRole('region', { name: copy.title });
    await expect(region.locator('.learn-tools li')).toHaveText(
      learningTools.map((tool) => tool.name),
    );
    for (const course of courses) {
      const card = region.getByRole('article').filter({ hasText: course.title });
      await expect(card.locator('li')).toHaveText(
        copy.courses[course.key].map((topic, i) => String(i + 1).padStart(2, '0') + topic),
      );
    }
    await expect(region.locator('.learn-after')).toHaveCSS('opacity', '1');
    await expect(region.locator('.learn-state span').last()).toHaveText(copy.editor.states[6]);
    await expect(region.locator('.learn-pause')).toBeHidden();
  });

test('static code and validation without JavaScript', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await ctx.newPage();
  await page.goto('/pt/#learning');
  await expect(page.locator('#learning .learn-after')).toContainText('itens.length === 0');
  await expect(page.locator('#learning .learn-checks span')).toHaveText(
    dictionary.pt.learning.editor.checks,
  );
  await ctx.close();
});

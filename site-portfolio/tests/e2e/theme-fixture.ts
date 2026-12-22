import type { Page } from '@playwright/test';

// Seed each emulated theme once, allowing manual choices to survive subsequent navigation.
export async function seedTheme(page: Page) {
  await page.addInitScript(() => {
    const theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (sessionStorage.getItem('fixture-theme') !== theme) {
      localStorage.setItem('gsa-theme', theme);
      sessionStorage.setItem('fixture-theme', theme);
    }
  });
}

import { expect, test } from '@playwright/test';

test('a step: its code, its answer and the way on', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: 'Let a value change' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Let a value change' })).toBeVisible();
  const app = page.frameLocator('.stage iframe');
  await expect(app.locator('body')).not.toBeEmpty({ timeout: 25_000 });
  const code = page.locator('.cm-content');
  const start = await code.innerText();
  await page.getByRole('button', { name: 'Show the answer' }).click();
  await expect.poll(() => code.innerText()).not.toBe(start);
  await expect(app.getByRole('button').first()).toBeVisible();
  await page.getByRole('button', { name: 'Back to my code' }).click();
  await expect.poll(() => code.innerText()).toBe(start);

  const next = page.getByRole('link', { name: 'Next', exact: true });
  const title = await next.getAttribute('title');
  await next.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title!);
  // The step that was finished has a mark, and keeps it
  await page.reload();
  await expect(page.locator('option', { hasText: 'Let a value change' })).toContainText('✓');
});

test('the last step leads on', async ({ page }) => {
  await page.goto('/learn');
  await page.locator('.chapters ol a').last().click();
  await expect(page.getByRole('link', { name: 'Finish' })).toBeVisible();
});

import { expect, test, type FrameLocator, type Page } from '@playwright/test';
import { change, editorOf } from './editor.js';

const appOf = (page: Page): FrameLocator => page.frameLocator('.stage iframe');
const button = (page: Page, name: RegExp) => appOf(page).getByRole('button', { name });

test('an edit is built, and the app keeps its state', async ({ page }) => {
  await page.goto('/playground');
  await button(page, /^Clicked/).click();
  await button(page, /^Clicked/).click();
  await change(page, 'Clicked', 'Pressed');
  await expect(button(page, /^Pressed 2 times/)).toBeVisible();

  // What the build refuses is shown with its fix, and the last app that built goes on
  await change(page, '${count()}', '${count}');
  const problem = page.locator('.panel li').first();
  await expect(problem).toContainText('THANE414');
  await expect(problem.getByRole('link', { name: /THANE414/ })).toHaveAttribute('href', /\/errors\/thane414/);
  await change(page, '${count}', '${count()}');
  await expect(problem).toBeHidden();
  await expect(button(page, /^Pressed 2 times/)).toBeVisible();

  await page.reload();
  await expect(button(page, /^Pressed/)).toBeVisible({ timeout: 20_000 });
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: /Reset to original/ }).click();
  await expect(button(page, /^Clicked/)).toBeVisible();
});

test('an error of the running app names its line', async ({ page }) => {
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await change(page, 'signal(0)', "signal(JSON.parse('nothing') as number)");
  await expect(page.locator('.stopped')).toContainText(/line \d/);
});

test('a loop that never ends is ended, with its line', async ({ page }) => {
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await change(page, 'const count = signal(0);', 'const count = signal(0);\n  while (count() === 0) {}');
  await expect(page.locator('.stopped')).toContainText('A loop ran for 3 seconds', { timeout: 15_000 });
  await expect(page.locator('.stopped')).toContainText(/line \d/);
  await change(page, '\n  while (count() === 0) {}', '');
  await expect(page.locator('.stopped')).toBeHidden();
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 15_000 });
});

test('an app that does not answer can be stopped', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chrome gives a sandboxed frame a process of its own');
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  // A pattern that takes years, where no loop can be ended
  await change(page, 'const count = signal(0);', "const count = signal(0);\n  /(a+)+$/.test(`${'a'.repeat(60)}b`);");
  await page.getByRole('button', { name: 'Stop it' }).click({ timeout: 15_000 });
  await expect(page.getByText('Your code is kept.')).toBeVisible();
  await expect(editorOf(page)).toHaveValue(/'a'\.repeat\(60\)/);
});

test('the files: a new one, another name, and none', async ({ page }) => {
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'New file' }).click();
  await page.getByLabel('Name of the new file').fill('src/tea.ts');
  await page.keyboard.press('Enter');
  await expect(page.locator('.tabs').getByRole('button', { name: 'tea.ts', exact: true })).toBeVisible();
  await editorOf(page).click();
  await page.keyboard.type("export const tea = 'Ceylon';");
  await page.locator('.tabs').getByRole('button', { name: 'components/Counter.ts', exact: true }).click();
  await change(page, "from 'thane';", "from 'thane';\nimport { tea } from '../tea.js';");
  await change(page, 'Clicked', '${tea}: clicked');
  await expect(button(page, /^Ceylon: clicked/)).toBeVisible();
});

test('the palette, the format command and the panels work by keys', async ({ page }) => {
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await change(page, 'const count = signal(0);', 'const   count=signal( 0 )');
  await page.keyboard.press('F1');
  await page.getByRole('combobox').fill('format');
  await page.keyboard.press('Enter');
  await expect(editorOf(page)).toHaveValue(/const count = signal\(0\);/);
  await page.keyboard.press('F1');
  await page.getByRole('combobox').fill('compiled');
  await page.keyboard.press('Enter');
  await expect(page.locator('.panel')).toContainText(/ships [\d.]+ KB/);
  await expect(page.locator('.panel pre .k').first()).toHaveText('import');
  // Out of the editor without a mouse
  await editorOf(page).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  await expect(editorOf(page)).not.toBeFocused();
});

test('a link holds the changed project', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chrome lets a test read the clipboard');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await change(page, 'Clicked', 'Shared');
  await expect(button(page, /^Shared/)).toBeVisible();
  await page.getByRole('button', { name: /^Share/ }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('/playground#code=');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const other = await context.newPage();
  const asked: string[] = [];
  other.on('request', (request) => asked.push(request.url()));
  await other.goto(link);
  await expect(button(other, /^Shared/)).toBeVisible({ timeout: 20_000 });
  expect(asked.filter((url) => url.includes('code='))).toEqual([]);

  await page.getByRole('button', { name: /^Copy for an agent/ }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('```ts');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.zip$/);
});

test('the preview cannot reach what the site keeps', async ({ page }) => {
  await page.goto('/playground');
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await page.evaluate(() => localStorage.setItem('secret', 'of the site'));
  await change(
    page,
    'const count = signal(0);',
    `const count = signal(0);
  let found = 'nothing';
  try { found = String(parent.localStorage.getItem('secret')); } catch { found = 'refused'; }
  console.log('kept:', localStorage.getItem('secret'), found);`,
  );
  await page.getByRole('button', { name: /^Console/ }).click();
  await expect(page.locator('.panel')).toContainText('kept: null refused');
});

test('the advanced store runs, with its routes', async ({ page }) => {
  await page.goto('/playground?app=advanced-store');
  await appOf(page)
    .getByRole('link', { name: /Espresso cup/ })
    .first()
    .click({ timeout: 25_000 });
  await expect(page.getByLabel('Address in the app')).toHaveValue('/products/espresso-cup');
  await page.locator('.view, .stage').first().waitFor();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByLabel('Address in the app')).toHaveValue('/');
});

test('on a phone, the code and the app take turns', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/playground');
  await expect(editorOf(page)).toBeVisible();
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(button(page, /^Clicked/)).toBeVisible({ timeout: 20_000 });
  await expect(editorOf(page)).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('on a phone, the preview is chosen before the script is there', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.route(/\.js$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });
  await page.goto('/playground', { waitUntil: 'commit' });
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(page.getByRole('button', { name: 'Preview' })).toHaveAttribute('aria-pressed', 'true');
  await expect(editorOf(page)).toBeHidden();
});

test('an example in a frame of another page', async ({ page }) => {
  await page.goto('/embed?example=counter');
  await page.getByRole('button', { name: /^Clicked/ }).click();
  await expect(page.getByRole('button', { name: 'Clicked 1 times' })).toBeVisible();
  await expect(page.locator('header.bar')).toHaveCount(0);
});

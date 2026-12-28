import { expect, test, type Page } from '@playwright/test';
import { change, editorOf, modOf, placeOf } from './editor.js';

/** What the rows show, which lie under the field: letter on letter, they are the same */
const shownBy = (page: Page) =>
  page.locator('code-editor .rows code').evaluateAll((all) => all.map((one) => one.textContent).join('\n'));
const expectCode = async (page: Page, code: string | RegExp): Promise<void> => {
  await expect(editorOf(page)).toHaveValue(code);
  expect(await shownBy(page)).toBe(await editorOf(page).inputValue());
};
/** Gives the key that is Ctrl there */
const open = async (page: Page, code?: string): Promise<string> => {
  await page.goto('/playground');
  // The page comes with what it shows. That its app runs says that the script is there, and the compiler
  await expect(page.frameLocator('.stage iframe').getByRole('button', { name: /^Clicked/ })).toBeVisible({
    timeout: 25_000,
  });
  const mod = await modOf(page);
  if (code === undefined) return mod;
  await change(page, await editorOf(page).inputValue(), code);
  await page.keyboard.press('ControlOrMeta+Home');
  return mod;
};

test('writing: brackets, indentation, suggestions, and the steps back', async ({ page }) => {
  const mod = await open(page);
  const start = await editorOf(page).inputValue();
  await page.mouse.click(...(Object.values(await placeOf(page, 'doubled')) as [number, number]));
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('const text = count().toFix');
  const list = page.getByRole('listbox', { name: 'Suggestions' });
  await expect(list.getByRole('option', { name: 'toFixed' })).toHaveAttribute('aria-selected', 'true');
  await page.waitForTimeout(100);
  await page.keyboard.press('Enter');
  await page.keyboard.type('(2);\nif (text) {\nconsole.log(text);');
  await expectCode(
    page,
    /\n {2}const text = count\(\)\.toFixed\(2\);\n {2}if \(text\) \{\n {4}console\.log\(text\);\n {2}\}\n/,
  );
  for (let step = 0; step < 80 && (await editorOf(page).inputValue()) !== start; step++)
    await page.keyboard.press(`${mod}+z`);
  await expectCode(page, start);
  await page.keyboard.press(`${mod}+Shift+z`);
  expect(await editorOf(page).inputValue()).not.toBe(start);
  // Asked for, the list comes without a letter
  await expect(list).toBeHidden();
  await page.keyboard.press('Control+Space');
  await expect(list.getByRole('option').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
});

test('a problem is told where it is, and the type of a name', async ({ page }) => {
  await open(page);
  await change(page, 'signal(0)', "signal<number>('tea')");
  await expect(page.locator('.gutter.error')).toHaveCount(1);
  const { x, y } = await placeOf(page, 'tea');
  await page.mouse.move(x, y);
  const tip = page.getByRole('tooltip');
  await expect(tip).toContainText('TS2345');
  await page.mouse.move(x + 1, y);
  await page.waitForTimeout(400);
  await expect(tip).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(tip).toBeHidden();
  const name = await placeOf(page, 'doubled');
  await page.mouse.move(name.x, name.y);
  await expect(tip).toContainText('ReadonlySignal<number>');
  // From a problem to the next, with the keys
  await editorOf(page).focus();
  await page.keyboard.press('F8');
  await expect(tip).toContainText('TS2345');
});

test('folds: a click, the keys, and none of the code is lost', async ({ page }) => {
  const code = "const teas = [\n  'Assam',\n  'Ceylon',\n];\nconst price = {\n  Assam: 4,\n};\n";
  const mod = await open(page, code);
  await page.locator('.gutter button').first().click();
  await expectCode(page, /^const teas = \[…\];\nconst price = \{\n/);
  await expect(page.locator('.rows > div')).toHaveCount(5);
  await page.keyboard.press(`${mod}+Alt+BracketLeft`);
  await expectCode(page, 'const teas = […];\nconst price = {…};\n');
  await page.keyboard.press('ControlOrMeta+Home');
  await page.keyboard.type('// ');
  await expectCode(page, '// const teas = […];\nconst price = {…};\n');
  const { x, y } = await placeOf(page, '…');
  await page.mouse.click(x - 1, y);
  await page.keyboard.press(`${mod}+Alt+BracketRight`);
  await expectCode(page, `// ${code}`);
});

test('several cursors: the same word, a rectangle, and one again', async ({ page }) => {
  const mod = await open(page, 'one = tea;\ntwo = tea;\nsix = tea;\n');
  await page.mouse.click(...(Object.values(await placeOf(page, 'tea')) as [number, number]));
  for (let word = 0; word < 3; word++) await page.keyboard.press(`${mod}+d`);
  await expect(page.locator('.others .cursor')).toHaveCount(2);
  await page.keyboard.type('milk');
  await page.keyboard.press('Home');
  await page.keyboard.type('x.');
  await page.keyboard.press('End');
  await page.keyboard.press('Backspace');
  await expectCode(page, 'x.one = milk\nx.two = milk\nx.six = milk\n');
  await page.keyboard.press('Escape');
  await expect(page.locator('.others .cursor')).toHaveCount(0);

  const [from, to] = [await placeOf(page, 'one'), await placeOf(page, 'six')];
  await page.keyboard.down('Alt');
  await page.mouse.move(from.x - 28, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x + 3, to.y, { steps: 3 });
  await page.mouse.up();
  await page.keyboard.up('Alt');
  await page.keyboard.press('Delete');
  await expectCode(page, 'e = milk\no = milk\nx = milk\n');
});

test('lines: moved, copied, turned into comments, and taken out', async ({ page }) => {
  const mod = await open(page, 'a\nb\nc');
  await page.keyboard.press('Alt+ArrowDown');
  await expectCode(page, 'b\na\nc');
  await page.keyboard.press('Alt+Shift+ArrowDown');
  await page.keyboard.press(`${mod}+/`);
  await expectCode(page, 'b\na\n// a\nc');
  await page.keyboard.press(`${mod}+Shift+k`);
  await page.keyboard.press('Tab');
  await expectCode(page, 'b\na\n  c');
  await page.keyboard.press('Shift+Tab');
  await expectCode(page, 'b\na\nc');
});

test('find and replace, and a line by its number', async ({ page }) => {
  const mod = await open(page, 'tea Tea team tea\nmilk');
  await page.keyboard.press(`${mod}+f`);
  const panel = page.getByRole('search', { name: 'Find in this file' });
  await expect(panel.getByLabel('Find')).toBeFocused();
  await page.keyboard.type('tea');
  await expect(panel.getByRole('status')).toHaveText('4 found');
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('status')).toHaveText('1 of 4');
  await panel.getByLabel('match case').check();
  await panel.getByLabel('by word').check();
  await expect(panel.getByRole('status')).toHaveText('1 of 2');
  await page.locator('search-panel').getByLabel('Replace').fill('chai');
  await page.getByRole('button', { name: 'replace all' }).click();
  await expectCode(page, 'chai Tea team chai\nmilk');
  await page.locator('search-panel').getByLabel('Replace').press('Escape');
  await expect(panel).toBeHidden();
  await expect(editorOf(page)).toBeFocused();
  await page.keyboard.press(`${mod}+Alt+g`);
  await page.getByLabel('Go to line').fill('2:3');
  await page.keyboard.press('Enter');
  await page.keyboard.type('-');
  await expectCode(page, 'chai Tea team chai\nmi-lk');
});

test('each file keeps its cursor and its steps, and a name leads to its file', async ({ page }) => {
  const mod = await open(page);
  const start = await editorOf(page).inputValue();
  await change(page, 'Clicked', 'Pressed');
  await page.getByRole('button', { name: 'main.ts', exact: true }).first().click();
  await expect(editorOf(page)).toHaveValue(/mount\(/);
  const { x, y } = await placeOf(page, 'Counter');
  await page.keyboard.down(mod);
  await page.mouse.click(x, y);
  await page.keyboard.up(mod);
  await expect(editorOf(page)).toHaveValue(/Pressed/);
  await expect(editorOf(page)).toBeFocused();
  await page.keyboard.press(`${mod}+z`);
  await expectCode(page, start);
});

test('long lines wrap, and the letters stay on one another', async ({ page }) => {
  await open(page, `const a = '${'word '.repeat(60)}';\n${'x'.repeat(400)}\nend`);
  const measure = () =>
    editorOf(page).evaluate((field: HTMLTextAreaElement) => {
      const frame = field.closest('.frame')!;
      // The field is as large as its text, so it never scrolls by itself
      return {
        over: field.scrollHeight - field.clientHeight + field.scrollWidth - field.clientWidth,
        isWide: frame.scrollWidth > frame.clientWidth,
      };
    });
  expect(await measure()).toEqual({ over: 0, isWide: true });
  await page.keyboard.press('Alt+z');
  await expect.poll(measure).toEqual({ over: 0, isWide: false });
});

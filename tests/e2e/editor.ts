import type { Page } from '@playwright/test';

/** The editor of a page: the field with its text */
export const editorOf = (page: Page) => page.locator('code-editor textarea');

/** The key that the page takes for Ctrl. The profile of WebKit says that it is a Mac, on any computer */
export const modOf = async (page: Page): Promise<'Meta' | 'Control'> =>
  (await page.evaluate(() => navigator.platform.startsWith('Mac'))) ? 'Meta' : 'Control';

/** Writes over a part of the code, as an input method or a paste does */
export const change = async (page: Page, from: string, to: string): Promise<void> =>
  editorOf(page).evaluate(
    (field: HTMLTextAreaElement, [was, is]) => {
      const at = field.value.indexOf(was!);
      if (at === -1) throw new Error(`The code does not hold ${was}: ${field.value.slice(0, 200)}`);
      field.focus();
      field.setSelectionRange(at, at + was!.length);
      if (is) document.execCommand('insertText', false, is);
      else document.execCommand('delete');
    },
    [from, to],
  );

/** Where the middle of a word of the code is on the screen */
export const placeOf = async (page: Page, word: string): Promise<{ x: number; y: number }> =>
  page.locator('code-editor .rows').evaluate((rows, wanted) => {
    const walker = document.createTreeWalker(rows, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.nodeValue!.indexOf(wanted);
      if (at === -1) continue;
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + wanted.length);
      const { left, width, top, height } = range.getBoundingClientRect();
      return { x: left + width / 2 + 1, y: top + height / 2 };
    }
    throw new Error(`The code does not show ${wanted}`);
  }, word);

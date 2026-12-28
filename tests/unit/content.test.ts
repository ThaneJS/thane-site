import { expect, test } from 'bun:test';
import { parsePage } from '../../scripts/lib/content.js';
import { changedLines } from '../../scripts/lib/diff.js';
import { highlight, languageOfFile, lineSet } from '../../scripts/lib/highlight.js';
import { parseArguments, renderMarkdown, type RenderContext } from '../../scripts/lib/markdown.js';
import { checkProse } from '../../scripts/lib/prose.js';
import { fromDocs, linkFromDocs, withoutDashes } from '../../scripts/lib/repo-docs.js';
import { forPackageManager } from '../../scripts/lib/windows.js';

const context: RenderContext = {
  page: '/a',
  file: 'content/a.md',
  strictIds: true,
  directive: ({ name, argument }) =>
    Promise.resolve({ html: `<i data-name="${name}">${argument}</i>`, markdown: `[${name} ${argument}]` }),
  linkFor: (code) => (code === 'when()' ? '/docs/reference/when' : undefined),
  term: () => undefined,
  terms: undefined,
};

test('a page has its fields and its text', () => {
  const { front, body } = parsePage(
    '---\ntitle: Signals\ndescription: What a signal is.\nkind: guide\n---\n\nText.\n',
    'a.md',
  );
  expect(front.title).toBe('Signals');
  expect(front.kind).toBe('guide');
  expect(body.trim()).toBe('Text.');
});

test('a page without a title is refused, by its file', () => {
  expect(() => parsePage('---\ndescription: No title.\n---\n\nText.\n', 'content/a.md')).toThrow('content/a.md');
});

test('a heading keeps the anchor it is given', async () => {
  const { html, anchors, toc } = await renderMarkdown('## Read a value {#reading}\n\nText.', context);
  expect(html).toContain('id="reading"');
  expect(html).not.toContain('{#reading}');
  expect([...anchors]).toContain('reading');
  expect(toc[0]?.text).toBe('Read a value');
});

test('markup in a text is a text, and code of the API is a link', async () => {
  const { html } = await renderMarkdown('Write `<button>` and `when()`.', context);
  expect(html).toContain('&lt;button&gt;');
  expect(html).toContain('href="/docs/reference/when"');
});

test('a directive is what its generator makes of it', async () => {
  const { html, markdown } = await renderMarkdown('Before.\n\n::live counter\n\nAfter.', context);
  expect(html).toContain('<i data-name="live">counter</i>');
  expect(markdown).toContain('[live counter]');
});

test('the options of a directive', () => {
  expect(parseArguments('counter file="a b.ts" lines=1-3')).toEqual({
    argument: 'counter',
    options: { file: 'a b.ts', lines: '1-3' },
  });
});

test('a command in the words of each package manager', () => {
  expect(forPackageManager('add thane', 'npm')).toBe('npm install thane');
  expect(forPackageManager('dlx thane init shop', 'pnpm')).toBe('pnpm dlx thane init shop');
  expect(forPackageManager('exec thane check', 'bun')).toBe('bunx thane check');
  expect(forPackageManager('cd shop', 'yarn')).toBe('cd shop');
});

test('the lines that changed', () => {
  const { removed, added } = changedLines('a\nb\nc', 'a\nB\nc\nd');
  expect([...removed]).toEqual([2]);
  expect([...added]).toEqual([2, 4]);
});

test('ranges of lines', () => {
  expect([...lineSet('3-5,9')]).toEqual([3, 4, 5, 9]);
  expect(lineSet(undefined).size).toBe(0);
});

test('code is coloured, and stays the same text', async () => {
  const code = "const name = signal('<b>');";
  const html = highlight(code, languageOfFile('a.ts'));
  const text = html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
  expect(text).toBe(code);
  expect(html).toContain('class=');
});

const saysOf = (text: string): string[] => checkProse(text, 'a.md', { own: true }).map((one) => one.text);

test('the prose check finds filler, spelling and long sentences', () => {
  expect(saysOf('This is a seamless way to write it.')).toHaveLength(1);
  expect(saysOf('Pick a color.').join()).toContain('colour');
  expect(saysOf(`${'word '.repeat(60)}end.`)).not.toHaveLength(0);
  expect(saysOf('Signals hold a value. A template that reads one follows it.')).toEqual([]);
});

test('the prose check leaves code alone', () => {
  expect(saysOf('Set `color` in the stylesheet.')).toEqual([]);
  expect(saysOf('```css\na { color: red }\n```')).toEqual([]);
});

test('code with a backtick in it stays one piece', async () => {
  const text = fromDocs('- a path: `a ? b : html\\`<a href=${c}>\\``;', { from: 'lint-rules.md' });
  const { html } = await renderMarkdown(text, context);
  expect(html).toContain('<code>a ? b : html`&lt;a href=${c}&gt;`</code>;');
});

test('dashes of the old documents become the punctuation of the site', () => {
  expect(withoutDashes('It is small — and quick.')).not.toContain('—');
});

test("a link of Thane's texts to the site is a link inside it", () => {
  const link = (href: string) => linkFromDocs(href, 'lint-rules.md');
  expect(link('https://thanejs.dev/docs/reference/when#a-load')).toBe('/docs/reference/when#a-load');
  expect(link('https://thanejs.dev/errors/thane414')).toBe('/errors/thane414');
  expect(link('https://thanejs.dev')).toBe('/');
  expect(link('https://thanejs.dev/')).toBe('/');
  expect(fromDocs('See [CSS](https://thanejs.dev/docs/reference/css).', { from: 'lint-rules.md' })).toBe(
    'See [CSS](/docs/reference/css).',
  );
});

test("a link of Thane's texts to anywhere else stays, and one to its old docs finds the page", () => {
  const link = (href: string) => linkFromDocs(href, 'lint-rules.md');
  expect(link('https://share.thanejs.dev/docs')).toBe('https://share.thanejs.dev/docs');
  expect(link('https://thanejs.development/docs')).toBe('https://thanejs.development/docs');
  expect(link('https://developer.mozilla.org/')).toBe('https://developer.mozilla.org/');
  expect(link('routing.md#guards')).toBe('/docs/guide/routing');
});

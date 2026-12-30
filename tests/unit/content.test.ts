import { expect, test } from 'bun:test';
import { parsePage } from '../../src/build/content.js';
import { changedLines } from '../../src/build/diff.js';
import { component, fence, forPackageManager, piecesOf, readProps, windowOfFence } from '../../src/build/markdown.js';
import { checkProse } from '../../src/build/prose.js';
import { fromDocs, linkFromDocs, withoutDashes } from '../../src/build/repo-docs.js';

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

test('a text is lines, and blocks of code with what stands beside their language', () => {
  expect(piecesOf('One.\n\n```ts title="a.ts" {2}\nlet a;\nlet b;\n```\nTwo.', 'a.md')).toEqual([
    { line: 'One.' },
    { line: '' },
    { language: 'ts', info: ' title="a.ts" {2}', code: 'let a;\nlet b;' },
    { line: 'Two.' },
  ]);
  expect(() => piecesOf('```ts\nlet a;', 'content/a.md')).toThrow('content/a.md: a block of code has no end');
});

test('a block of code that has backticks in it is written with more of them', () => {
  expect(fence('md', '```ts\nlet a;\n```')).toBe('````md\n```ts\nlet a;\n```\n````');
});

test('the props of a component are JSON, without a sign that Markdown reads', () => {
  expect(component('Stat', { title: 'a `b` <c>', none: undefined })).toBe(
    '<Stat title={"a \\u0060b\\u0060 \\u003cc\\u003e"} />',
  );
  expect(component('Band', { look: 'hero' }, 'Text.')).toBe('<Band look={"hero"}>\n\nText.\n\n</Band>');
});

test('the props of a short tag', () => {
  expect(readProps('id="counter" wrapped title="A counter"')).toEqual({
    id: 'counter',
    wrapped: 'true',
    title: 'A counter',
  });
});

test('code that nothing checks says why', () => {
  const block = { language: 'ts', info: '', code: 'let a;' };
  expect(() => windowOfFence(block, 'block-1', 'content/a.md')).toThrow('has to be a checked example');
  expect(windowOfFence({ ...block, info: ' unchecked="a part"' }, 'block-1', 'content/a.md')).toContain('<CodeWindow');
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

test('code with a backtick in it stays one piece', () => {
  expect(fromDocs('- a path: `a ? b : html\\`<a href=${c}>\\``;', { from: 'lint-rules.md' })).toContain(
    '`` a ? b : html`<a href=${c}>` ``;',
  );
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

import { afterAll, beforeAll, expect, test } from 'bun:test';
import { nearestPages, search } from '../../src/app/services/search.service.js';
import { DIST } from '../../scripts/lib/paths.js';

/** What a reader types, and the page that has to come first, or among the first. Runs over the index in `dist/` */
const ownFetch = globalThis.fetch;
afterAll(() => {
  globalThis.fetch = ownFetch;
});
beforeAll(async () => {
  globalThis.fetch = (async (path: string) => new Response(Bun.file(`${DIST}${path}`))) as unknown as typeof fetch;
  await search('signal');
  // The texts come after the index
  await new Promise((resolve) => setTimeout(resolve, 200));
});
const found = async (asked: string): Promise<string[]> => (await search(asked)).map(({ href }) => href.split('#')[0]!);

const FIRST: [asked: string, page: string][] = [
  // An exact name
  ['signal', '/docs/reference/signal'],
  ['computed', '/docs/reference/computed'],
  ['repeat', '/docs/reference/repeat'],
  ['when()', '/docs/reference/when'],
  ['defineComponent', '/docs/reference/define-component'],
  ['linked', '/docs/reference/linked'],
  ['onMount', '/docs/guide/lifecycle'],
  // An error, by its code and by its message
  ['THANE414', '/errors/thane414'],
  ['thane 414', '/errors/thane414'],
  ['src/app.component.ts:9:20 error THANE417: `props.start` is read once', '/errors/thane417'],
  // Typing errors, and words apart
  ['signl', '/docs/guide/signals'],
  ['debouce', '/docs/recipes/debounce-an-input'],
  ['drop down', '/docs/recipes/dropdown'],
  // What somebody wants to do
  ['modal', '/docs/recipes/modal'],
  ['dark mode', '/docs/recipes/dark-theme'],
  ['infinite scroll', '/docs/recipes/infinite-list'],
  ['install', '/docs/start/installation'],
];
for (const [asked, page] of FIRST)
  test(`"${asked}" finds ${page} first`, async () => {
    expect((await found(asked)).slice(0, 1)).toEqual([page]);
  });

const AMONG: [asked: string, page: string][] = [
  // Words of other frameworks
  ['useState', '/docs/guide/signals'],
  ['ref', '/docs/guide/signals'],
  ['$state', '/docs/guide/signals'],
  ['createSignal', '/docs/guide/signals'],
  ['v-if', '/docs/guide/conditionals'],
  ['ngFor', '/docs/guide/lists'],
  ['useEffect', '/docs/guide/effects'],
  ['useMemo', '/docs/guide/computed'],
  ['slots', '/docs/recipes/pass-content-into-a-component'],
  ['form validation', '/docs/recipes/form-validation'],
  ['server rendering', '/docs/recipes/server-rendering'],
  ['react', '/compare/react'],
];
for (const [asked, page] of AMONG)
  test(`"${asked}" finds ${page} among the first five`, async () => {
    expect((await found(asked)).slice(0, 5)).toContain(page);
  });

test('nothing is found for nothing, and near pages for an address that is wrong', async () => {
  expect(await search('  ')).toEqual([]);
  expect(await search('zxqwv')).toEqual([]);
  expect((await nearestPages('/docs/guide/signal')).map(({ href }) => href as string)).toContain('/docs/guide/signals');
});

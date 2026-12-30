/** The files the site's search reads: all pages with their headings and words first, and their texts after them */
import { FRAMEWORK_NAMES, type Framework } from '../../site.config.js';
import type { SearchIndex, SearchPage, SearchTexts } from '../../src/app/models/Search.js';
import { DIST, readJson } from '../../src/build/paths.js';
import type { Site } from '../../src/build/site.js';
import { kindOf } from '../../src/build/texts.js';

const KIND_NAMES: Record<string, string> = {
  start: 'Start',
  guide: 'Guide',
  recipe: 'Recipe',
  reference: 'Reference',
  concept: 'Explanation',
  error: 'Build error',
  migration: 'Migration',
  example: 'Example',
  benchmark: 'Benchmark',
  comparison: 'Comparison',
  post: 'Blog',
  release: 'Release',
  page: 'Page',
  learn: 'Tutorial',
};

/** A text as Thane's build writes it for the app */
interface Written {
  headings: { id: string; text: string; level: number }[];
  body: Body;
}
interface Body {
  html: string;
  parts?: [component: string, props: Record<string, unknown>, children?: Body][];
}

const plain = (html: string): string =>
  html
    .replace(/<(pre|figure)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Words every page has say nothing of one */
const clip = (text: string, most: number): string =>
  text.length <= most ? text : text.slice(0, text.lastIndexOf(' ', most));

/** What stands under each heading, and before the first */
const sectionsOf = ({ body }: Written): [id: string, text: string][] =>
  body.html
    .split(/(?=<h[23]\b)/)
    .map((part): [string, string] => {
      const [heading = '', id = ''] = /^<h[23][^>]*\sid="([^"]+)"[\s\S]*?<\/h[23]>/.exec(part) ?? [];
      return [id, clip(plain(part.slice(heading.length)), 420)];
    })
    .filter(([, text]) => text.length > 0);

export const searchFiles = ({ pages: all, examples, api }: Site): { index: SearchIndex; texts: SearchTexts } => {
  const kinds = Object.values(KIND_NAMES);
  const pages: SearchPage[] = [];
  const texts: SearchTexts = [];
  const best = new Map<string, SearchIndex['terms'][number]>();
  const ranks = new Map<string, number>();
  /** What the build prints for each code, by the examples that fail with it */
  const messages = new Map<string, string>();
  for (const example of examples.values())
    for (const { code, message } of example.sides[0]?.diagnostics ?? [])
      messages.set(code, `${messages.get(code) ?? ''} ${message}`.trim());

  for (const page of all.values()) {
    const { path, front } = page;
    if (front.robots?.includes('noindex')) continue;
    const written = readJson<Written>(`${DIST}/content/pages/${path === '/' ? 'index' : path.slice(1)}.json`);
    const kind = path.startsWith('/docs/start') ? 'start' : path.startsWith('/learn') ? 'learn' : kindOf(page);
    const code = /^\/errors\/(thane\d+)$/.exec(path)?.[1]?.toUpperCase();
    const words = [
      ...(front.keywords ?? []),
      ...(front.errors ?? []),
      ...(code ? [messages.get(code) ?? ''] : []),
      ...api.filter((one) => one.path === path).map((one) => `${one.name} ${one.module}`),
    ];
    const at =
      pages.push({
        h: path as SearchPage['h'],
        t: front.title,
        k: kinds.indexOf(KIND_NAMES[kind] ?? 'Page'),
        d: front.description,
        ...(words.length > 0 ? { w: words.join(' ') } : {}),
        s: written.headings.filter(({ level }) => level < 4).map(({ id, text }) => [id, text]),
      }) - 1;
    // The snippets' pages repeat what the page that shows them says
    texts.push(path.startsWith('/examples/snippets/') ? [] : sectionsOf(written));

    // The pages that explain come before the ones that only show
    const place = ['guide', 'reference', 'recipe'].indexOf(kindOf(page));
    if (place === -1) continue;
    for (const [framework, text] of Object.entries(front.comingFrom ?? {})) {
      for (const [nth, match] of [...text!.matchAll(/`([^`]+)`/g)].entries()) {
        // `ref()`, `@for (item of items(); …)` and `{#each items as item}` are asked for as `ref`, `@for` and `#each`
        const term = match[1]!
          .replace(/^\{(?=[#:])/, '')
          .replace(/[\s(].*$/s, '')
          .replace(/\}$/, '');
        if (term.length < 2 || term.length > 32) continue;
        const key = `${framework} ${term}`;
        // The page that a word is the subject of answers it: its sentence starts with the word
        const rank = (match.index === 0 ? 0 : nth === 0 ? 3 : 6) + place;
        if (rank >= (ranks.get(key) ?? Infinity)) continue;
        ranks.set(key, rank);
        best.set(key, [term, at, FRAMEWORK_NAMES[framework as Framework]]);
      }
    }
  }
  return { index: { kinds, pages, terms: [...best.values()] }, texts };
};

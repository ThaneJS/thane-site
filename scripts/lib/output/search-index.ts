/** The files the site's search reads: all pages with their headings and words first, and their texts after them */
import type { SearchIndex, SearchPage, SearchTexts } from '../../../src/app/models/search.model.js';
import { FRAMEWORK_NAMES, type Framework } from '../../../site.config.js';
import type { ApiEntry } from '../api.js';
import type { BuiltPage } from '../site.js';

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

/** Words every page has say nothing of one */
const clip = (text: string, most: number): string =>
  text.length <= most ? text : text.slice(0, text.lastIndexOf(' ', most));

export const searchFiles = (
  built: BuiltPage[],
  /** What the build prints for each code, by the examples that fail with it */
  messages: ReadonlyMap<string, string>,
  api: ApiEntry[],
): { index: SearchIndex; texts: SearchTexts } => {
  const kinds = Object.values(KIND_NAMES);
  const pages: SearchPage[] = [];
  const texts: SearchTexts = [];
  const best = new Map<string, SearchIndex['terms'][number]>();
  const ranks = new Map<string, number>();
  // The pages that explain come before the ones that only show
  const shown = built.filter(({ page }) => !page.front.robots?.includes('noindex'));
  for (const { page, data, rendered } of shown) {
    const kind = data.path.startsWith('/docs/start') ? 'start' : data.path.startsWith('/learn') ? 'learn' : data.kind;
    const code = /^\/errors\/thane(\d+)$/.exec(data.path)?.[1];
    const words = [
      ...(page.front.keywords ?? []),
      ...(page.front.errors ?? []),
      ...(code ? [messages.get(`THANE${code}`) ?? ''] : []),
      ...api.filter((one) => one.path === data.path).map((one) => `${one.name} ${one.module}`),
    ];
    const at =
      pages.push({
        h: data.path as SearchPage['h'],
        t: data.title,
        k: kinds.indexOf(KIND_NAMES[kind] ?? 'Page'),
        d: data.description,
        ...(words.length > 0 ? { w: words.join(' ') } : {}),
        s: rendered.toc.map(({ id, text }) => [id, text]),
      }) - 1;
    // The snippets' pages repeat what the page that shows them says
    texts.push(
      data.path.startsWith('/examples/snippets/')
        ? []
        : rendered.sections
            .map(({ id, text }): [string, string] => [id, clip(text.replace(/\s+/g, ' ').trim(), 420)])
            .filter(([, text]) => text.length > 0),
    );
    if (!['guide', 'recipe', 'reference'].includes(data.kind)) continue;
    for (const [framework, text] of Object.entries(page.front.comingFrom ?? {})) {
      for (const [place, match] of [...text!.matchAll(/`([^`]+)`/g)].entries()) {
        // `ref()`, `@for (item of items(); …)` and `{#each items as item}` are asked for as `ref`, `@for` and `#each`
        const term = match[1]!
          .replace(/^\{(?=[#:])/, '')
          .replace(/[\s(].*$/s, '')
          .replace(/\}$/, '');
        if (term.length < 2 || term.length > 32) continue;
        const key = `${framework} ${term}`;
        // The page that a word is the subject of answers it: its sentence starts with the word
        const rank =
          (match.index === 0 ? 0 : place === 0 ? 3 : 6) + ['guide', 'reference', 'recipe'].indexOf(data.kind);
        if (rank >= (ranks.get(key) ?? Infinity)) continue;
        ranks.set(key, rank);
        best.set(key, [term, at, FRAMEWORK_NAMES[framework as Framework]]);
      }
    }
  }
  const terms = [...best.values()];
  return { index: { kinds, pages, terms }, texts };
};

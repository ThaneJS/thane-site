/** The files the site's search reads: all pages with their headings and words first, and their texts after them */
import { FRAMEWORK_NAMES, type Framework } from '../../site.config.js';
import type { SearchIndex, SearchPage, SearchTexts } from '../app/models/Search.js';
import { fileOf } from './content.js';
import type { Site } from './site.js';
import { kindOf } from './texts.js';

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

/** The words of a piece of Markdown */
const plain = (text: string): string =>
  text
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[((?:[^[\]]|\[[^\]]*\])*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(?:[-*+]|\d+\.|>(?: \[!\w+\])?)\s|^[\s|:-]+$/gm, ' ')
    .replace(/`+|\*\*/g, '')
    .replaceAll('|', ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Words every page has say nothing of one */
const clip = (text: string, most: number): string =>
  text.length <= most ? text : text.slice(0, text.lastIndexOf(' ', most));

interface Section {
  id: string;
  title: string;
  level: number;
  text: string;
}
/** A text by its headings, which each have an id of their own: `## Read a value {#reading}` */
const sectionsOf = (markdown: string): Section[] =>
  markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/^ *(`{3,}|~{3,})[^]*?^ *\1 *$/gm, '')
    .split(/^(?=#{2,4} )/m)
    .map((part) => {
      const [heading = '', signs = '', title = '', id = ''] =
        /^(#{2,4}) (.*?) *(?:\{#([\w.-]+)\})? *$/m.exec(part) ?? [];
      const isHeading = part.startsWith('#');
      return {
        id: isHeading ? id : '',
        title: isHeading ? plain(title) : '',
        level: isHeading ? signs.length : 1,
        text: clip(plain(isHeading ? part.slice(heading.length) : part), 420),
      };
    });

export const searchFiles = (
  { pages: all, examples, api }: Site,
  written: Record<string, string>,
): { index: SearchIndex; texts: SearchTexts } => {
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
    const sections = sectionsOf(written[fileOf(page)]!);
    const kind = path.startsWith('/docs/start') ? 'start' : path.startsWith('/learn') ? 'learn' : kindOf(page);
    const code = /^\/errors\/(thane\d+)$/.exec(path)?.[1]?.toUpperCase();
    const words = [
      ...(front.keywords ?? []),
      ...(front.errors ?? []),
      ...(code ? [messages.get(code) ?? ''] : []),
      ...api.filter((one) => one.path.split('#')[0] === path).map((one) => `${one.name} ${one.module}`),
    ];
    const at =
      pages.push({
        h: path as SearchPage['h'],
        t: front.title,
        k: kinds.indexOf(KIND_NAMES[kind] ?? 'Page'),
        d: front.description,
        ...(words.length > 0 ? { w: words.join(' ') } : {}),
        s: sections.filter(({ level }) => level === 2 || level === 3).map(({ id, title }) => [id, title]),
      }) - 1;
    // The snippets' pages repeat what the page that shows them says
    texts.push(
      path.startsWith('/examples/snippets/')
        ? []
        : sections.filter(({ level, text }) => level < 4 && text).map(({ id, text }) => [id, text]),
    );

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

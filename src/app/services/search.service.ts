/** Looks things up in the site's own index, in the browser. Nothing that is typed leaves the page. */
import type { SearchIndex, SearchPage, SearchResult, SearchTexts } from '../models/search.model.js';

let index: Promise<SearchIndex> | undefined;
let texts: Promise<SearchTexts> | undefined;

const load = async <T>(name: string): Promise<T> => {
  const response = await fetch(`/_search/${name}.json`);
  if (!response.ok) throw new Error(`The search index could not be loaded: ${response.status}`);
  return (await response.json()) as T;
};
export const loadIndex = (): Promise<SearchIndex> =>
  (index ??= load<SearchIndex>('index').catch((error: unknown) => {
    index = undefined;
    throw error;
  }));
const loadTexts = (): Promise<SearchTexts> =>
  (texts ??= load<SearchTexts>('texts').catch(() => {
    texts = undefined;
    return [];
  }));

const plain = (text: string): string => text.toLowerCase().replace(/[`'"’]/g, '');
/** A name without what is written around it: `when()`, `<Show>`, `{#if}`, `*ngFor` */
const bare = (text: string): string =>
  plain(text)
    .replace(/[()<>{}*]/g, '')
    .trim();
/** `lists` finds `list`, and `binding` finds `bindings` */
const stem = (word: string): string => (word.length > 4 ? word.replace(/(?:es|s|ing|ed)$/, '') : word);
const split = (text: string): string[] =>
  plain(text)
    .split(/[^\p{L}\p{N}$@#:*-]+/u)
    .filter(Boolean);

/** How many letters apart two words are, up to `most`. Two letters that changed places count as one */
const distance = (a: string, b: string, most: number): number => {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, at) => at);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(last[j]! + 1, row[j - 1]! + 1, last[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, before[j - 2]! + 1);
      row.push(cost);
      least = Math.min(least, cost);
    }
    if (least > most) return most + 1;
    before = last;
    last = row;
  }
  return last[b.length]!;
};

/** How well a word is found in some words: 1 as it is, less as the start of one, inside one, or nearly */
const found = (word: string, words: readonly string[]): number => {
  let best = 0;
  const root = stem(word);
  const slips = word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0;
  for (const one of words) {
    if (one === word) return 1;
    const other = stem(one);
    if (other === root) best = Math.max(best, 0.95);
    else if (one.startsWith(word)) best = Math.max(best, 0.8);
    else if (word.length > 2 && one.includes(word)) best = Math.max(best, 0.5);
    else if (slips > 0 && best < 0.4 && distance(other, root, slips) <= slips) best = 0.4;
  }
  return best;
};

const prepared = new WeakMap<SearchPage, { title: string[]; words: string[]; about: string[]; headings: string[][] }>();
const wordsOf = (page: SearchPage) => {
  let words = prepared.get(page);
  if (!words) {
    // `defineComponent` is found by `component` too
    const parts = (text: string): string[] => [...split(text), ...split(text.replace(/([a-z])([A-Z])/g, '$1 $2'))];
    words = {
      title: [...parts(page.t), ...split(page.h.split('/').at(-1)!.replaceAll('-', ' '))],
      words: parts(page.w ?? ''),
      about: split(page.d),
      headings: page.s.map(([, text]) => parts(text)),
    };
    prepared.set(page, words);
  }
  return words;
};

const excerptOf = (text: string, words: readonly string[]): string => {
  const lower = text.toLowerCase();
  const at = Math.max(0, ...words.map((word) => lower.indexOf(word)));
  const from = at > 60 ? lower.lastIndexOf(' ', at - 40) + 1 : 0;
  return `${from > 0 ? '… ' : ''}${text.slice(from, from + 150).trim()}${text.length > from + 150 ? ' …' : ''}`;
};

/** A page that is what was asked for comes before one that only mentions it */
const KIND_WEIGHT: Record<string, number> = {
  Guide: 1.12,
  Reference: 1.1,
  Recipe: 1.08,
  Start: 1.1,
  Example: 0.72,
  Release: 0.6,
  Benchmark: 0.9,
};

export const search = async (query: string, most = 24): Promise<SearchResult[]> => {
  const { kinds, pages, terms } = await loadIndex();
  const asked = query.trim();
  if (asked === '') return [];
  const results = new Map<number, SearchResult & { score: number }>();
  const add = (at: number, score: number, more: Partial<SearchResult> = {}): void => {
    const page = pages[at]!;
    const known = results.get(at);
    if (known && known.score >= score) return;
    results.set(at, {
      href: page.h,
      title: page.t,
      kind: kinds[page.k]!,
      heading: '',
      excerpt: page.d,
      note: known?.note ?? '',
      ...more,
      score,
    });
  };

  // An error code, alone or in a message that was pasted
  for (const [, code] of asked.matchAll(/\bTHANE[-\s]?(\d{3})\b/gi)) {
    const at = pages.findIndex((page) => page.h === `/errors/thane${code}`);
    if (at !== -1) add(at, 1000);
  }

  const words = [...new Set(split(asked.replace(/^.*?error THANE\d+:\s*/i, '')))].slice(0, 24);
  if (words.length === 0) return [...results.values()];

  // A word of another framework
  const wanted = bare(asked);
  for (const [term, at, framework] of terms) {
    // Half a word, as it is typed. `react` is the framework, and not the start of `react-dom`
    const half = wanted.length > 3 && wanted !== framework.toLowerCase();
    const name = bare(term);
    const score = name === wanted ? 420 : words.includes(name) ? 160 : half && name.startsWith(wanted) ? 120 : 0;
    if (score > 0) add(at, score, { note: `${framework}'s ${term}. In Thane this is:` });
  }

  const second =
    asked.length > 2
      ? await Promise.race([loadTexts(), new Promise<SearchTexts>((late) => setTimeout(() => late([]), 40))])
      : [];
  const joined = words.length > 1 ? words.join('') : '';
  // A pasted message has words that no page has: names of the reader's own
  const needed = words.length > 5 ? words.length * 0.45 : words.length;

  for (const [at, page] of pages.entries()) {
    const own = wordsOf(page);
    let score = 0;
    let matched = 0;
    let bestHeading = -1;
    let bestHeadingScore = 0;
    const inHeadings = own.headings.map(() => 0);
    let excerpt = '';
    for (const word of words) {
      const title = found(word, own.title) * 10;
      const keyword = found(word, own.words) * 6;
      const about = found(word, own.about) * 2.5;
      let heading = 0;
      for (const [place, list] of own.headings.entries()) {
        const one = found(word, list) * 4;
        inHeadings[place]! += one;
        heading = Math.max(heading, one);
      }
      let best = Math.max(title, keyword, heading, about);
      if (best < 1.2 && second[at]) {
        const section = second[at].findIndex(([, text]) => text.toLowerCase().includes(word));
        if (section !== -1) {
          best = 1.2;
          excerpt ||= excerptOf(second[at][section]![1], words);
          const [id] = second[at][section]!;
          const place = page.s.findIndex(([one]) => one === id);
          if (place !== -1) inHeadings[place]! += 1;
        }
      }
      if (best > 0) matched++;
      score += best + (title > 0 ? title * 0.4 : 0);
    }
    if (joined && own.title.includes(joined)) {
      matched = words.length;
      score += 14;
    }
    if (matched < needed) continue;
    for (const [place, value] of inHeadings.entries()) {
      if (value > bestHeadingScore) {
        bestHeadingScore = value;
        bestHeading = place;
      }
    }
    const kind = kinds[page.k]!;
    score = (score / words.length) * (KIND_WEIGHT[kind] ?? 1);
    // The exact name of an export comes before everything, and that of a command or a page before what is only like it
    if (bare(page.t) === wanted) score += kind === 'Reference' ? 500 : 60;
    else if (plain(page.t).startsWith(`${wanted}:`)) score += 60;
    const titleHas = words.every((word) => found(word, own.title) >= 0.8);
    const section =
      !titleHas && bestHeading !== -1 && bestHeadingScore >= words.length * 2 ? page.s[bestHeading]! : undefined;
    add(at, score, {
      ...(section ? { href: `${page.h}#${section[0]}`, heading: section[1] } : {}),
      ...(excerpt ? { excerpt } : {}),
    });
  }
  return [...results.values()].sort((a, b) => b.score - a.score).slice(0, most);
};

/** The pages whose address is closest to one that does not exist */
export const nearestPages = async (path: string): Promise<{ href: string; title: string }[]> => {
  const { pages } = await loadIndex();
  const last = (address: string): string =>
    address
      .toLowerCase()
      .replace(/\.(html?|md)$/, '')
      .split('/')
      .filter(Boolean)
      .at(-1) ?? '';
  const wanted = last(path);
  if (!wanted) return [];
  const near = pages
    .map((page) => {
      const own = last(page.h);
      if (own === '') return { href: page.h, title: page.t, apart: Infinity };
      const apart =
        own.includes(wanted) || (wanted.length > 4 && wanted.includes(own)) ? 0.5 : distance(own, wanted, 3);
      return { href: page.h, title: page.t, apart: apart + (page.h.startsWith('/examples/snippets') ? 0.4 : 0) };
    })
    .filter(({ apart }) => apart <= 3)
    .sort((a, b) => a.apart - b.apart)
    .slice(0, 5);
  if (near.length > 0) return near;
  return (await search(wanted.replaceAll('-', ' '), 5)).map(({ href, title }) => ({ href, title }));
};

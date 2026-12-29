import type { RoutePaths } from 'thane';

/** The first index, which is loaded when the search opens: every page with its headings and the words it is found by */
export interface SearchPage {
  /** Address */
  h: RoutePaths;
  /** Title */
  t: string;
  /** Kind, as an index of `kinds` */
  k: number;
  /** Description */
  d: string;
  /** More words: keywords, error messages, names of exports */
  w?: string;
  /** Headings, each with its id */
  s: [id: string, text: string][];
}

export interface SearchIndex {
  kinds: string[];
  pages: SearchPage[];
  /** The words of other frameworks: `useState`, which page answers it, and whose word it is */
  terms: [term: string, page: number, framework: string][];
}

/** The second one, which follows: the start of each section's text, by page */
export type SearchTexts = [id: string, text: string][][];

export interface SearchResult {
  href: RoutePaths;
  title: string;
  kind: string;
  /** The heading that matched, when one did */
  heading: string;
  excerpt: string;
  /** "In Thane this is …", for a word of another framework */
  note: string;
}

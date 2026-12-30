import type { Article } from 'thane/content';

/** What a page of text has besides its text: the fields of its front matter, and what `src/build/` works out for it */

export interface PageLink {
  href: string;
  title: string;
}

export interface RelatedPage extends PageLink {
  description: string;
}

/** Where a step of the tutorial is in it */
export interface LessonPlace {
  chapter: string;
  /** Counted from 1, over all chapters */
  number: number;
  challenge: boolean;
}

export type Status = 'built-in' | 'pattern' | 'not-supported';

export type PageText = Pick<Article, 'title' | 'path' | 'markdown' | 'body' | 'headings'> & {
  /** The heading of the page, when it says more than the title */
  readonly heading?: string | undefined;
  readonly description: string;
  readonly kind: string;
  /** `docs` has the sidebar and the list of headings, `article` is one column, and `wide` lays itself out */
  readonly layout: string;
  readonly status?: string | undefined;
  /** The version the feature came with, and the one the page was last checked against, with its day */
  readonly since?: string | undefined;
  readonly checkedVersion?: string | undefined;
  readonly checkedDate?: string | undefined;
  readonly date?: string | undefined;
  readonly author?: string | undefined;
  readonly crumbs: readonly PageLink[];
  readonly previous?: PageLink | undefined;
  readonly next?: PageLink | undefined;
  readonly related?: readonly RelatedPage[] | undefined;
  /** Where the page is edited */
  readonly edit: string;
  readonly image: string;
  /** What a search engine reads of the page (schema.org) */
  readonly structured: object;
  /** For a step of the tutorial */
  readonly lesson?: LessonPlace | undefined;
};

export interface NavPage {
  href: string;
  title: string;
}
export interface NavGroup {
  title: string;
  pages: NavPage[];
}
export interface NavSection {
  id: string;
  title: string;
  href: string;
  groups: NavGroup[];
}

/** What the app is told of the whole site, in `/site.json` */
export interface SiteData {
  navigation: NavSection[];
  /** The words of the glossary with their meaning, by their ids */
  terms: Record<string, string>;
}

/** A list of pages, in groups */
export interface ListRow {
  href: string;
  title: string;
  /** Without a text on any of them, the pages stand in columns */
  text?: string | undefined;
  /** The title is a name in code */
  code?: boolean;
  badge?: string;
}
export interface ListGroup {
  id?: string;
  title?: string;
  rows: ListRow[];
}

export interface Card {
  href: string;
  title: string;
  text: string;
  figure?: string;
  note?: string;
  image?: string;
  links?: PageLink[];
}

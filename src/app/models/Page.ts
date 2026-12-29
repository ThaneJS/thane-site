/** What a content page is besides its article: the build writes it into the page, and the app shows it around it */

export type PageKind =
  | 'guide'
  | 'recipe'
  | 'reference'
  | 'concept'
  | 'error'
  | 'migration'
  | 'example'
  | 'benchmark'
  | 'comparison'
  | 'post'
  | 'release'
  | 'lesson'
  | 'page';

export type Status = 'built-in' | 'pattern' | 'not-supported';

export interface PageLink {
  href: string;
  title: string;
  description?: string;
}

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

/** Where a step of the tutorial is in it */
export interface LessonData {
  chapter: string;
  /** Counted from 1, over all chapters */
  number: number;
  challenge: boolean;
}

export interface PageData {
  path: string;
  title: string;
  /** The heading of the page, when it says more than the title */
  heading?: string;
  description: string;
  /**
   * `docs` has the sidebar and the list of headings, `article` is one column, `wide` lays itself out, and `lesson` is a
   * step of the tutorial, with its code beside it
   */
  layout: 'docs' | 'article' | 'wide' | 'lesson';
  kind: PageKind;
  kindLabel?: string;
  status?: Status;
  /** The version the feature came with, and the one the page was last checked against, with its date */
  since?: string;
  checkedVersion?: string;
  checkedDate?: string;
  /** For a post */
  date?: string;
  author?: string;
  lesson?: LessonData;
  crumbs: PageLink[];
  toc: TocEntry[];
  previous?: PageLink;
  next?: PageLink;
  /** The same idea in other frameworks, as HTML by the framework's id */
  comingFrom?: Partial<Record<string, string>>;
  related: PageLink[];
  /** Where the page is edited, and the page's Markdown */
  edit?: string;
  twin: string;
  /** The link-preview image, for a visitor who comes here by a link inside the site */
  image?: string;
  /** What the page loads of script when all of it is read, compressed, in KB: measured by the build */
  script?: string;
  canonical: string;
}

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

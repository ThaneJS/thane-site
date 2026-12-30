/** The pages of the site as they are written: a Markdown file with front matter, or one a generator makes */
import { filesIn } from 'thane/build';
import type { LessonPlace, Status } from '../app/models/Page.js';
import { FRAMEWORKS, site, type Framework } from '../../site.config.js';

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

export interface FrontMatter {
  title: string;
  /** The page's `<h1>`, when it is longer than the title */
  heading?: string;
  description: string;
  kind?: PageKind;
  layout?: 'docs' | 'article' | 'wide' | 'lesson';
  /** The heading the page is under in the sidebar */
  group?: string;
  order?: number;
  status?: Status;
  /** The version the feature came with; `next` for what has not been released */
  since?: string;
  /** The day the page was last read against Thane */
  checked?: string;
  date?: string;
  author?: string;
  /** The ids of the capabilities the page answers for (project/capabilities.json) */
  capabilities?: string[];
  /** The same idea in the words of other frameworks, as Markdown */
  comingFrom?: Partial<Record<Framework, string>>;
  /** More words a reader may search for */
  keywords?: string[];
  do?: string[];
  dont?: string[];
  /** Paths of related pages */
  related?: string[];
  /** Codes of build errors that the page is about */
  errors?: string[];
  robots?: string;
  /** For a step of the tutorial, which `src/build/tutorial.ts` makes a page of */
  lesson?: LessonPlace;
  /** Older addresses of the page */
  redirectFrom?: string[];
}

export interface Page {
  path: string;
  section: string;
  front: FrontMatter;
  /** Its Markdown, with the short tags of the site (tags.ts) */
  body: string;
  /** Where it is edited */
  edit: string;
  /** The file it was read from, for messages */
  file: string;
  generated: boolean;
}

const HEAD = /^---\n([\s\S]*?)\n---\n/;

export const parsePage = (text: string, file: string): { front: FrontMatter; body: string } => {
  const match = HEAD.exec(text);
  if (!match) throw new Error(`${file} has no front matter`);
  let front: FrontMatter;
  try {
    front = Bun.YAML.parse(match[1]!) as FrontMatter;
  } catch (error) {
    throw new Error(`${file}: its front matter does not parse: ${String(error)}`);
  }
  for (const field of ['title', 'description'] as const) {
    if (typeof front[field] !== 'string') throw new Error(`${file}: its front matter has no ${field}`);
  }
  for (const name of Object.keys(front.comingFrom ?? {})) {
    if (!FRAMEWORKS.includes(name as Framework)) throw new Error(`${file}: comingFrom names ${name}`);
  }
  // YAML reads a bare date as a date in some parsers, and a version as a number
  for (const field of ['checked', 'date', 'since'] as const) {
    if (front[field] !== undefined) front[field] = String(front[field]).slice(0, 10);
  }
  return { front, body: text.slice(match[0].length) };
};

/** Every page that is written by hand: `content/docs/guide/signals.md` is `/docs/guide/signals` */
export const writtenPages = (): Page[] =>
  filesIn('content/**/*.md').map(({ path: file, text }) => {
    const { front, body } = parsePage(text.replaceAll('\r\n', '\n'), file);
    const path = `/${file.slice('content/'.length, -'.md'.length).replace(/(^|\/)index$/, '')}`;
    const [, area = '', section = ''] = path.split('/');
    return {
      path,
      section: area === 'docs' ? section : area,
      front,
      body,
      edit: `${site.source}/edit/${site.branch}/${file}`,
      file,
      generated: false,
    };
  });

/** The file of a page's text in `content/`, which a folder's own page shares its name with */
export const fileOf = ({ path, file, generated }: Page): string =>
  generated ? `${path.slice(1)}.md` : file.slice('content/'.length);

/** The site's content, read and generated: what the build makes texts and files of, and `bun run check` reports on */
import { filesIn } from 'thane/build';
import type { NavSection } from '../app/models/Page.js';
import { apiEntries, type ApiEntry } from './api.js';
import { writtenPages, type Page } from './content.js';
import { exampleIds, loadExample, type Example } from './examples.js';
import { errorEntries, errorPages, type ErrorEntry } from './generators/errors.js';
import { chartPages, examplePages } from './generators/examples.js';
import { projectPages } from './generators/project.js';
import { rulePages } from './generators/rules.js';
import { SITE, inTurns, kebab, readJson } from './paths.js';
import { examplesIn } from './tags.js';
import { loadTutorial, tutorialPages, type TutorialChapter } from './tutorial.js';

export interface SectionInfo {
  id: string;
  title: string;
  kind: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  forms: string[];
  definition: string;
}

export interface Site {
  pages: Map<string, Page>;
  examples: Map<string, Example>;
  errors: ErrorEntry[];
  api: ApiEntry[];
  navigation: NavSection[];
  tutorial: TutorialChapter[];
  glossary: GlossaryTerm[];
  /** The pages that show each example */
  shownOn: Map<string, string[]>;
  problems: string[];
}

export const SECTIONS = readJson<SectionInfo[]>(`${SITE}/data/sections.json`);
/** Pages that are written in the app itself, and not as content */
export const APP_PAGES = ['/playground', '/search'];

const loadGlossary = (): GlossaryTerm[] =>
  readJson<{ term: string; forms?: string[]; definition: string }[]>(`${SITE}/data/glossary.json`).map(
    ({ term, forms = [], definition }) => ({ id: kebab(term), term, forms: [term, ...forms], definition }),
  );

const byOrder = (a: Page, b: Page): number =>
  (a.front.order ?? 1000) - (b.front.order ?? 1000) || a.front.title.localeCompare(b.front.title);

const navigationOf = (pages: Map<string, Page>): NavSection[] =>
  SECTIONS.map(({ id, title }) => {
    const own = [...pages.values()].filter(({ path }) => path.startsWith(`/docs/${id}/`)).sort(byOrder);
    const groups = [...Map.groupBy(own, ({ front }) => front.group ?? '')].map(([name, some]) => ({
      title: name,
      pages: some.map(({ path, front }) => ({ href: path, title: front.title })),
    }));
    if (id === 'reference') groups[0]?.pages.push({ href: '/errors', title: 'Error codes' });
    return { id, title, href: own[0]?.path ?? '/docs', groups };
  }).filter(({ groups }) => groups.length > 0);

export interface LoadOptions {
  /** Only these examples are built; the rest are known by name */
  examples?: Set<string>;
}

export const loadSite = async (options: LoadOptions = {}): Promise<Site> => {
  // `thane dev` follows a change to what is read here
  filesIn('data/**/*.{json,md,ts,css}');
  const problems: string[] = [];
  const ids = exampleIds();
  const errors = errorEntries(problems);
  const examples = new Map<string, Example>();
  await inTurns(
    ids.filter((id) => options.examples?.has(id) ?? true),
    6,
    async (id) => {
      try {
        examples.set(id, await loadExample(id));
      } catch (error) {
        problems.push(error instanceof Error ? error.message : String(error));
      }
    },
  );

  const written = writtenPages();
  const tutorial = loadTutorial();
  const shownOn = new Map<string, string[]>();
  const generated = [
    ...errorPages(errors, new Set(ids), problems),
    ...rulePages(),
    ...projectPages(),
    ...chartPages(),
    ...tutorialPages(tutorial),
  ];
  for (const { path, body } of [...generated, ...written])
    for (const id of new Set(examplesIn(body))) shownOn.set(id, [...(shownOn.get(id) ?? []), path]);
  const titles = new Map([...generated, ...written].map(({ path, front }) => [path, front.title]));
  const snippets = [...examples.values()].sort((a, b) => a.id.localeCompare(b.id));
  generated.push(...examplePages(snippets, shownOn, titles));

  const pages = new Map<string, Page>();
  for (const page of [...generated, ...written]) {
    // A page that is written goes over one that is generated: the author knew
    if (pages.get(page.path)?.generated === false)
      problems.push(`${page.file}: ${page.path} is another page's address`);
    pages.set(page.path, page);
  }
  return {
    pages,
    examples,
    errors,
    api: apiEntries,
    navigation: navigationOf(pages),
    tutorial,
    glossary: loadGlossary(),
    shownOn,
    problems,
  };
};

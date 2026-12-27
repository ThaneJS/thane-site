/** All of the site's content, read, generated and checked: what the build writes out and what `check` reports on */
import { existsSync, readFileSync } from 'node:fs';
import type { NavSection, PageData, PageLink } from '../../src/app/models/page.model.js';
import { site } from '../../site.config.js';
import { apiEntries, type ApiEntry } from './api.js';
import { writtenPages, type Page } from './content.js';
import { charts, withFigures } from './data.js';
import { exampleIds, loadExample, type Example } from './examples.js';
import { errorEntries, errorPages, type ErrorEntry } from './generators/errors.js';
import { chartPages, examplePages } from './generators/examples.js';
import { listOf } from './generators/lists.js';
import { projectPages } from './generators/project.js';
import { rulePages } from './generators/rules.js';
import { runDirective } from './directives.js';
import { renderMarkdown, type Rendered } from './markdown.js';
import { loadTutorial, tutorialPages, type TutorialChapter } from './tutorial.js';
import { SITE, escapeHtml, inTurns, readJson, thanePackage } from './paths.js';
import { checkProse } from './prose.js';
import { withDocs } from './repo-docs.js';
import { marked } from 'marked';

export interface SectionInfo {
  id: string;
  title: string;
  kind: string;
}

export interface BuiltPage {
  page: Page;
  data: PageData;
  rendered: Rendered;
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
  build: (page: Page) => Promise<BuiltPage>;
}

export const SECTIONS = readJson<SectionInfo[]>(`${SITE}/content/sections.json`);
const KIND_LABELS: Record<string, string> = {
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
  lesson: 'Tutorial',
  page: '',
};
const AREAS: Record<string, PageLink> = {
  docs: { href: '/docs', title: 'Docs' },
  learn: { href: '/learn', title: 'Tutorial' },
  errors: { href: '/errors', title: 'Error codes' },
  examples: { href: '/examples', title: 'Examples' },
  benchmarks: { href: '/benchmarks', title: 'Benchmarks' },
  compare: { href: '/compare', title: 'Comparisons' },
  blog: { href: '/blog', title: 'Blog' },
};
/** Pages that are written in the app itself, and not as content */
export const APP_PAGES = ['/playground', '/search'];

const EXAMPLE_DIRECTIVES = /^::(live|error|change|compare|static|compiled) (\S+)/gm;

const inlineMarkdown = (text: string): string => marked.parseInline(text, { async: false }) as string;

const loadGlossary = (): GlossaryTerm[] =>
  existsSync(`${SITE}/content/glossary.json`)
    ? readJson<{ term: string; forms?: string[]; definition: string }[]>(`${SITE}/content/glossary.json`).map(
        (one) => ({
          id: one.term.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          term: one.term,
          forms: [one.term, ...(one.forms ?? [])],
          definition: one.definition,
        }),
      )
    : [];

const byOrder = (a: Page, b: Page): number =>
  (a.front.order ?? 1000) - (b.front.order ?? 1000) || a.front.title.localeCompare(b.front.title);

const navigationOf = (pages: Map<string, Page>): NavSection[] =>
  SECTIONS.map((section) => {
    const own = [...pages.values()]
      .filter(
        (page) => page.section === section.id && page.path.startsWith('/docs/') && page.path.split('/').length === 4,
      )
      .sort(byOrder);
    const groups = new Map<string, NavSection['groups'][number]>();
    for (const page of own) {
      const title = page.front.group ?? '';
      if (!groups.has(title)) groups.set(title, { title, pages: [] });
      groups.get(title)!.pages.push({ href: page.path, title: page.front.title });
    }
    if (section.id === 'reference') {
      const group = groups.get('') ?? { title: '', pages: [] };
      groups.set('', group);
      group.pages.push({ href: '/errors', title: 'Error codes' });
    }
    return { id: section.id, title: section.title, href: own[0]?.path ?? '/docs', groups: [...groups.values()] };
  }).filter((section) => section.groups.some((group) => group.pages.length > 0));

export interface LoadOptions {
  /** Only these examples are built; the rest are known by name */
  examples?: Set<string>;
}

export const loadSite = async (options: LoadOptions = {}): Promise<Site> => {
  const problems: string[] = [];
  const ids = exampleIds();
  const errors = errorEntries(problems);
  const wanted = options.examples ? ids.filter((id) => options.examples!.has(id)) : ids;
  const examples = new Map<string, Example>();
  await inTurns(wanted, 6, async (id) => {
    try {
      examples.set(id, await loadExample(id));
    } catch (error) {
      problems.push(error instanceof Error ? error.message : String(error));
    }
  });

  const written = writtenPages();
  const tutorial = loadTutorial();
  const lessons = tutorialPages(tutorial);
  const generated: Page[] = [
    ...errorPages(errors, new Set(ids), problems),
    ...rulePages(),
    ...projectPages(),
    ...examplePages([...examples.values()].sort((a, b) => a.id.localeCompare(b.id))),
    ...chartPages(),
    ...lessons,
  ];
  const pages = new Map<string, Page>();
  for (const page of [...generated, ...written]) {
    // A page that is written goes over one that is generated: the author knew
    if (pages.has(page.path) && !pages.get(page.path)!.generated)
      problems.push(`${page.file}: ${page.path} is another page's address`);
    pages.set(page.path, page);
  }

  const shownOn = new Map<string, string[]>();
  for (const page of pages.values()) {
    if (page.path.startsWith('/examples/snippets/')) continue;
    for (const [, , id = ''] of page.body.matchAll(EXAMPLE_DIRECTIVES)) {
      const places = shownOn.get(id) ?? [];
      if (!places.includes(page.path)) shownOn.set(id, [...places, page.path]);
    }
  }

  const navigation = navigationOf(pages);
  const ordered = navigation
    .flatMap((section) => section.groups.flatMap((group) => group.pages))
    .filter(({ href }) => href.startsWith('/docs/'));
  const glossary = loadGlossary();
  const byForm = new Map(glossary.flatMap((one) => one.forms.map((form) => [form.toLowerCase(), one])));
  const forms = [...byForm.keys()]
    .sort((a, b) => b.length - a.length)
    .map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const terms = forms.length > 0 ? new RegExp(`(?<![\\w-])(?:${forms.join('|')})(?![\\w-])`, 'gi') : undefined;

  const linkFor = (code: string): string | undefined => {
    const error = /^THANE\d+$/.exec(code);
    if (error) return errors.some((one) => one.code === code) ? `/errors/${code.toLowerCase()}` : undefined;
    const name = /^(?:<([A-Z]\w*)>|(\w+)(?:\(\)|\(…\))?)$/.exec(code)?.[2];
    if (!name) return undefined;
    const entry = apiEntries.find((one) => one.name === name && (one.kind === 'value' || /^[A-Z]/.test(name)));
    // \`html\`, \`css\` and \`ref\` are words of other things too; with their brackets, or alone, they are Thane's here
    return entry && pages.has(entry.path) ? entry.path : undefined;
  };

  const linkTo = (path: string, from: string): PageLink | undefined => {
    const page = pages.get(path);
    if (!page) {
      if (!APP_PAGES.includes(path)) problems.push(`${from}: \`related\` names ${path}, which is no page`);
      return undefined;
    }
    return { href: path, title: page.front.title, description: page.front.description };
  };

  const crumbsOf = (page: Page): PageLink[] => {
    const parts = page.path.split('/').filter(Boolean);
    const crumbs: PageLink[] = [];
    const area = AREAS[parts[0]!];
    if (area && page.path !== area.href) crumbs.push(area);
    if (parts[0] === 'docs' && parts.length > 2) {
      const section = navigation.find((one) => one.id === parts[1]);
      if (section) crumbs.push({ href: `/docs#${section.id}`, title: section.title });
    }
    if (page.path.startsWith('/examples/snippets/')) crumbs.push({ href: '/examples/snippets', title: 'Snippets' });
    return crumbs;
  };

  const build = async (page: Page): Promise<BuiltPage> => {
    const body = withFigures(withDocs(page.body, page.file));
    const rendered = await renderMarkdown(body, {
      page: page.path,
      file: page.file,
      strictIds: !page.generated,
      linkFor,
      terms: page.path === '/docs/reference/glossary' || page.front.layout === 'wide' ? undefined : terms,
      term: (word) => byForm.get(word.toLowerCase()),
      directive: (directive) =>
        runDirective(
          directive,
          {
            example: (id) => {
              const example = examples.get(id);
              if (!example) throw new Error(`${page.file}: there is no example ${id}, or it does not build`);
              return example;
            },
            list: (name, listOptions) =>
              listOf(name, listOptions, {
                page,
                pages,
                navigation,
                errors,
                api: apiEntries,
                examples,
                glossary,
                tutorial,
                shownOn,
                linkFor,
              }),
            usedCharts: new Set(),
          },
          page.file,
        ),
    });

    const { front } = page;
    const lists = [
      ...(front.do
        ? [
            `<div class="do"><h2 id="do">Do</h2><ul>${front.do.map((one) => `<li>${inlineMarkdown(one)}</li>`).join('')}</ul></div>`,
          ]
        : []),
      ...(front.dont
        ? [
            `<div class="dont"><h2 id="do-not">Do not</h2><ul>${front.dont.map((one) => `<li>${inlineMarkdown(one)}</li>`).join('')}</ul></div>`,
          ]
        : []),
    ];
    if (lists.length > 0) {
      rendered.html += `\n<div class="do-and-dont">${lists.join('')}</div>`;
      rendered.markdown += `\n${front.do ? `\n## Do\n\n${front.do.map((one) => `- ${one}`).join('\n')}\n` : ''}${front.dont ? `\n## Do not\n\n${front.dont.map((one) => `- ${one}`).join('\n')}\n` : ''}`;
      if (front.do) rendered.toc.push({ id: 'do', text: 'Do and do not', level: 2 });
      rendered.anchors.add('do').add('do-not');
    }

    const row = front.lesson ? lessons.map((one) => ({ href: one.path, title: one.front.title })) : ordered;
    const at = row.findIndex(({ href }) => href === page.path);
    const related = (front.related ?? []).map((path) => linkTo(path, page.file)).filter((one) => one !== undefined);
    const comingFrom = front.comingFrom
      ? Object.fromEntries(Object.entries(front.comingFrom).map(([name, text]) => [name, inlineMarkdown(text!)]))
      : undefined;
    const kind =
      front.kind ?? (SECTIONS.find((one) => one.id === page.section)?.kind as PageData['kind'] | undefined) ?? 'page';
    const twin = page.path === '/' ? '/index.md' : `${page.path}.md`;
    const data: PageData = {
      path: page.path,
      title: front.title,
      ...(front.heading ? { heading: front.heading } : {}),
      description: front.description,
      layout: front.layout ?? (page.path.startsWith('/docs') || page.section === 'errors' ? 'docs' : 'article'),
      kind,
      ...(KIND_LABELS[kind] ? { kindLabel: KIND_LABELS[kind] } : {}),
      ...(front.status ? { status: front.status } : {}),
      ...(front.since ? { since: front.since } : {}),
      ...(front.checked !== undefined
        ? { checkedVersion: thanePackage.version, checkedDate: front.checked || BUILD_DATE }
        : {}),
      ...(front.date ? { date: front.date } : {}),
      ...(front.author ? { author: front.author } : {}),
      ...(front.lesson ? { lesson: front.lesson } : {}),
      crumbs: crumbsOf(page),
      toc: rendered.toc,
      ...(at > 0 ? { previous: row[at - 1]! } : {}),
      ...(at !== -1 && at < row.length - 1 ? { next: row[at + 1]! } : {}),
      ...(comingFrom ? { comingFrom } : {}),
      related,
      ...(page.edit ? { edit: page.edit } : {}),
      twin,
      canonical: `${site.url}${page.path === '/' ? '/' : page.path}`,
    };
    return { page, data, rendered };
  };

  return { pages, examples, errors, api: apiEntries, navigation, tutorial, glossary, shownOn, problems, build };
};

export const BUILD_DATE = new Date().toISOString().slice(0, 10);

/** What a page's own text says that it should not, by its line in the file */
export const proseOf = (page: Page): ReturnType<typeof checkProse> => {
  if (page.generated) return checkProse(page.body, page.file, { own: false });
  const text = readFileSync(`${SITE}/${page.file}`, 'utf8').replaceAll('\r\n', '\n');
  const head = text.slice(0, text.length - page.body.length).split('\n').length;
  return [
    ...checkProse(page.front.description, page.file, { own: true }),
    ...checkProse(
      [...(page.front.do ?? []), ...(page.front.dont ?? []), ...Object.values(page.front.comingFrom ?? {})].join(
        '\n\n',
      ),
      page.file,
      { own: true },
    ),
    ...checkProse(page.body, page.file, { own: true, firstLine: head }),
  ];
};

export const chartIds = charts.map(({ id }) => id);
export const fragmentOf = ({ data, rendered }: BuiltPage): string =>
  `<article class="content ${data.layout} ${data.kind}" data-page="${data.path}" data-about="${escapeHtml(JSON.stringify(data))}">\n${rendered.html}\n</article>`;

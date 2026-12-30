/** The lists of the site: its exports, its error codes, its recipes, the pages of a folder */
import type { Card, ListGroup, ListRow } from '../app/models/Page.js';
import type { ApiEntry } from './api.js';
import { datasets, statOf } from './data.js';
import { appCards } from './example-apps.js';
import { allRules } from './generators/rules.js';
import type { ErrorEntry } from './generators/errors.js';
import { component } from './markdown.js';
import { SITE, kebab, readJson } from './paths.js';
import { withoutDashes } from './repo-docs.js';
import type { Site } from './site.js';

const pageList = (groups: ListGroup[], filter?: string): string => component('PageList', { groups, filter });
const cardList = (look: 'areas' | 'cards' | 'app-cards', cards: Card[]): string =>
  component('CardList', { look, cards });

const plain = (text: string): string =>
  withoutDashes(text)
    .replace(/`/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\{@link (\w+)\}/g, '$1');

const rowOf = ({ pages }: Site, path: string): ListRow => {
  const { title, description } = pages.get(path)!.front;
  return { href: path, title, text: description };
};

export const apiList = ({ api, pages }: Site): string => {
  const groups: [title: string, id: string, match: (one: ApiEntry) => boolean][] = (
    ['thane', 'thane/router', 'thane/content', 'thane/build', 'thane/check'] as const
  ).flatMap((module): [string, string, (one: ApiEntry) => boolean][] => [
    [`From ${module}`, kebab(module), (one) => one.module === module && one.kind === 'value'],
    [`Types from ${module}`, `${kebab(module)}-types`, (one) => one.module === module && one.kind === 'type'],
  ]);
  return pageList(
    groups
      .map(([title, id, match]) => ({
        title,
        id,
        rows: api
          .filter(match)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((one) => ({
            href: one.path,
            title: one.name,
            code: true,
            text: pages.get(one.path)?.front.description ?? plain(one.summary),
          })),
      }))
      .filter(({ rows }) => rows.length > 0),
    'Filter the exports',
  );
};

export const errorList = ({ errors }: Site): string => {
  const rows = (from: number, to: number): ListRow[] =>
    errors
      .filter(({ code }) => Number(code.slice(5)) >= from && Number(code.slice(5)) < to)
      .map((one: ErrorEntry) => ({
        href: one.path,
        title: one.code,
        code: true,
        text: one.title.replace(/^./, (first) => first.toUpperCase()),
        ...(one.severity === 'warning' ? { badge: 'Warning' } : {}),
      }));
  return pageList(
    [
      { title: 'State, components and data', id: 'rules', rows: rows(400, 439) },
      { title: 'Texts and the build file', id: 'texts', rows: rows(439, 1000) },
      { title: 'Templates', id: 'templates', rows: rows(0, 100) },
      { title: 'The build itself', id: 'build', rows: rows(200, 400) },
    ],
    'Filter by code or words',
  );
};

export const ruleList = ({ pages }: Site): string => {
  const groups = Map.groupBy(allRules(), ({ href }) => pages.get(href.split('#')[0]!)!.front.title);
  return pageList(
    [...groups].map(([title, rules]) => ({
      title,
      id: kebab(title),
      rows: rules.map((rule) => ({ href: rule.href, title: rule.id, text: plain(rule.title) })),
    })),
  );
};

/** Every section of the docs, with its pages */
export const docsIndex = ({ navigation }: Site): string =>
  pageList(
    navigation.map(({ id, title, groups }) => ({
      id,
      title,
      rows: groups.flatMap((group) => group.pages),
    })),
    'Filter the pages',
  );

export const pagesOf = (site: Site, folder: string, newestFirst: boolean): string => {
  const found = [...site.pages.values()].filter(({ path }) => path.startsWith(`${folder}/`));
  if (newestFirst) found.sort((a, b) => (b.front.date ?? '').localeCompare(a.front.date ?? ''));
  else found.sort((a, b) => (a.front.order ?? 1000) - (b.front.order ?? 1000));
  return pageList([
    {
      rows: found.map(({ path, front }) => ({
        ...rowOf(site, path),
        ...(front.date ? { badge: front.date } : {}),
      })),
    },
  ]);
};

/** The chapters of the tutorial, whose steps are numbered from first to last */
export const chapters = ({ tutorial }: Site): string => {
  let number = 0;
  const all = tutorial.map(({ id, title, description, steps }) => {
    const rows = steps.map(({ title, path, challenge }) => {
      const badge = challenge ? ' <span class="badge">Challenge</span>' : '';
      return `${++number}. [${title}](${path})${badge}`;
    });
    return `<section>\n\n## ${title} {#${id}}\n\n${description}\n\n${rows.join('\n')}\n\n</section>`;
  });
  return `<div class="chapters">\n\n${all.join('\n\n')}\n\n</div>`;
};

export const snippetList = ({ examples }: Site): string => {
  const titles: Record<string, string> = {
    live: 'Running examples',
    change: 'Before and after',
    compare: 'Beside another framework',
    error: 'What the build refuses',
    static: 'Code',
  };
  const all = [...examples.values()].sort((a, b) => a.meta.title.localeCompare(b.meta.title));
  return pageList(
    Object.entries(titles).map(([kind, title]) => ({
      title,
      id: kebab(title),
      rows: all
        .filter(({ meta }) => meta.kind === kind)
        .map(({ id, meta }) => ({ href: `/examples/snippets/${id}`, title: meta.title, text: meta.summary })),
    })),
    'Filter the examples',
  );
};

interface Capability {
  id: string;
  group: string;
  name: string;
  status: 'built-in' | 'pattern' | 'not-supported';
  page: string;
  api: string[];
}

/** What Thane can do, by area, each with some of the pages that show it */
export const capabilityAreas = (): string => {
  const all = readJson<Capability[]>(`${SITE}/project/capabilities.json`);
  const areas = readJson<{ title: string; href: string; text: string; groups: string[] }[]>(`${SITE}/data/areas.json`);
  return cardList(
    'areas',
    areas.map(({ groups, ...area }) => ({
      ...area,
      links: all
        .filter((one) => groups.includes(one.group) && one.status === 'built-in' && one.page !== area.href)
        .slice(0, 4)
        .map(({ page, name }) => ({ href: page, title: name })),
    })),
  );
};

/** The benchmarks of the hub, each with the figure that stands for it */
const BENCHMARKS = [
  { path: '/benchmarks/js-framework-benchmark', stat: 'speed', dataset: 'js-framework-benchmark' },
  { path: '/benchmarks/app-size', stat: 'counter', dataset: 'app-size' },
  { path: '/benchmarks/agents', stat: 'agents', dataset: 'agent-benchmark' },
  { path: '/benchmarks/what-the-build-refuses', stat: 'refused', dataset: 'build-checks' },
  { path: '/benchmarks/prerendering', stat: 'prerendering', dataset: 'prerendering' },
];
export const benchmarkCards = (): string =>
  cardList(
    'cards',
    BENCHMARKS.map(({ path, stat, dataset }) => {
      const { title, run, date } = datasets.get(dataset)!;
      const { prefix, value, decimals, suffix, sentence } = statOf(stat);
      return {
        href: path,
        title,
        figure: `${prefix}${value.toFixed(decimals)}${suffix}`,
        text: sentence,
        note: `${run}, ${date}`,
      };
    }),
  );

export const exampleAppCards = async (): Promise<string> => cardList('app-cards', await appCards());

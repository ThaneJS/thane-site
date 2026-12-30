/** Each page of the site as a text of Thane's: its fields, with what its place in the site adds, and its Markdown */
import { FRAMEWORK_NAMES, type Framework } from '../../site.config.js';
import type { PageLink } from '../app/models/Page.js';
import { fileOf, type Page } from './content.js';
import { withFigures } from './data.js';
import { component, withFields } from './markdown.js';
import { SITE, inTurns, thanePackage } from './paths.js';
import { cardsOf } from './preview-cards.js';
import { SECTIONS, type Site } from './site.js';
import { structuredData } from './structured-data.js';
import { filled } from './tags.js';

const AREAS: Record<string, string> = {
  docs: 'Docs',
  learn: 'Tutorial',
  errors: 'Error codes',
  examples: 'Examples',
  benchmarks: 'Benchmarks',
  compare: 'Comparisons',
  blog: 'Blog',
};

/** The pages above a page */
export const crumbsOf = ({ path }: Page): PageLink[] => {
  const [area = '', section] = path.split('/').filter(Boolean);
  const crumbs: PageLink[] = [];
  if (AREAS[area] && path !== `/${area}`) crumbs.push({ href: `/${area}`, title: AREAS[area] });
  const own = area === 'docs' && SECTIONS.find(({ id }) => id === section);
  if (own) crumbs.push({ href: `/docs#${own.id}`, title: own.title });
  if (path.startsWith('/examples/snippets/')) crumbs.push({ href: '/examples/snippets', title: 'Snippets' });
  return crumbs;
};

export const kindOf = ({ front, section }: Page): string =>
  front.kind ?? SECTIONS.find(({ id }) => id === section)?.kind ?? 'page';
export const layoutOf = ({ front, path, section }: Page): string =>
  front.layout ?? (path.startsWith('/docs') || section === 'errors' ? 'docs' : 'article');

/** The day each file last changed, from version control. A file that only got another name or place did not change */
const changedDays = (): Map<string, string> => {
  const changes = new Map<string, string>();
  /** What the files of today were called before */
  const names = new Map<string, string>();
  const log = Bun.spawnSync(['git', 'log', '--format=@%cs', '--name-status', '-M', '-l9999'], { cwd: SITE });
  let day = '';
  for (const line of log.stdout.toString().split('\n')) {
    if (line.startsWith('@')) day = line.slice(1);
    const [, file, moved] = line.split('\t');
    if (!file) continue;
    if (moved) names.set(file, names.get(moved) ?? moved);
    else {
      const now = names.get(file) ?? file;
      if (!changes.has(now)) changes.set(now, day);
    }
  }
  return changes;
};

/** A line of a text with its links: names of the API and codes to their pages, and the first use of each term */
const linker = (page: Page, { pages, api, errors, glossary }: Site): ((line: string) => string) => {
  const linkFor = (code: string): string | undefined => {
    if (/^THANE\d+$/.test(code)) return errors.find((one) => one.code === code)?.path;
    const [, tag, name = tag] = /^(?:<([A-Z]\w*)>|(\w+)(?:\(\)|\(…\))?)$/.exec(code) ?? [];
    const entry = name && api.find((one) => one.name === name && (one.kind === 'value' || /^[A-Z]/.test(name)));
    return entry && pages.has(entry.path) ? entry.path : undefined;
  };
  const byForm = new Map(glossary.flatMap(({ id, forms }) => forms.map((form) => [form.toLowerCase(), id])));
  const forms = [...byForm.keys()]
    .sort((a, b) => b.length - a.length)
    .map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const terms = new RegExp(`(?<![\\w-])(?:${forms.join('|')})(?![\\w-])`, 'gi');
  const used = new Set<string>();
  const withoutTerms = page.path === '/docs/reference/glossary' || layoutOf(page) === 'wide';

  return (line) => {
    if (/^\s*(#|<|\[!|> \[!)/.test(line)) return line;
    // Links, code and tags are at the odd places
    const parts = line.split(/(!?\[(?:[^[\]`]|`[^`]*`|\[[^\]]*\])*\]\([^)]*\)|(?<!`)`+(?!`).*?(?<!`)`+(?!`)|<[^>]*>)/);
    return parts
      .map((part, at) => {
        if (at % 2 === 1) {
          const to = /^`[^`]+`$/.test(part) ? linkFor(part.slice(1, -1)) : undefined;
          return to && to !== page.path ? `[${part}](${to})` : part;
        }
        if (withoutTerms || line.startsWith('|')) return part;
        return part.replace(terms, (word) => {
          const id = byForm.get(word.toLowerCase())!;
          if (used.has(id)) return word;
          used.add(id);
          return `[${word}](/docs/reference/glossary#${id})`;
        });
      })
      .join('');
  };
};

/** The parts of a page that its front matter holds, as Markdown */
const above = ({ front }: Page, line: (text: string) => string): string => {
  const notes = Object.entries(front.comingFrom ?? {});
  if (notes.length === 0) return '';
  return component(
    'ComingFrom',
    { frameworks: notes.map(([id]) => ({ id, name: FRAMEWORK_NAMES[id as Framework] })) },
    notes.map(([, text]) => line(text!)).join('\n\n'),
  );
};
const below = ({ front }: Page): string => {
  const list = (title: string, id: string, items: string[] = []): string =>
    items.length > 0 ? `<div>\n\n## ${title} {#${id}}\n\n${items.map((item) => `- ${item}`).join('\n')}\n\n</div>` : '';
  const lists = [list('Do', 'do', front.do), list('Do not', 'do-not', front.dont)].filter(Boolean);
  return lists.length > 0 ? component('DoAndDont', {}, lists.join('\n\n')) : '';
};

/** The texts of the site by their files in `content/` */
export const siteTexts = async (site: Site): Promise<Record<`${string}.md`, string>> => {
  const { pages, navigation, tutorial, problems } = site;
  const linkTo = (path: string): PageLink => ({ href: path, title: pages.get(path)!.front.title });
  const docs = navigation
    .flatMap(({ groups }) => groups.flatMap((group) => group.pages))
    .map(({ href }) => href)
    .filter((href) => href.startsWith('/docs/'));
  const lessons = tutorial.flatMap(({ steps }) => steps.map(({ path }) => path));
  const changed = changedDays();
  const today = new Date().toISOString().slice(0, 10);
  const cards = cardsOf(site);

  const textOf = async (page: Page): Promise<string> => {
    const { path, front, file, edit } = page;
    const row = front.lesson ? lessons : docs;
    const at = row.indexOf(path);
    const line = linker(page, site);
    // One after the other: a term is a link where it comes first
    const body = [above(page, line), await filled(withFigures(page.body), site, page, line), below(page)];
    const related = (front.related ?? []).flatMap((other) => {
      const found = pages.get(other);
      if (!found && !APP.has(other)) problems.push(`${file}: \`related\` names ${other}, which is no page`);
      return found ? [{ ...linkTo(other), description: found.front.description }] : [];
    });
    const updated = changed.get(file) ?? (front.checked || today);
    const fields = {
      title: front.title,
      heading: front.heading,
      description: front.description,
      date: front.date,
      updated: front.date && updated < front.date ? front.date : updated,
      author: front.author,
      order: front.order,
      robots: front.robots,
      kind: kindOf(page),
      layout: layoutOf(page),
      status: front.status,
      since: front.since,
      ...(front.checked === undefined
        ? {}
        : { checkedVersion: thanePackage.version, checkedDate: front.checked || today }),
      lesson: front.lesson,
      crumbs: crumbsOf(page),
      previous: at > 0 ? linkTo(row[at - 1]!) : undefined,
      next: at !== -1 && at < row.length - 1 ? linkTo(row[at + 1]!) : undefined,
      related: related.length > 0 ? related : undefined,
      edit,
      image: cards.get(path)!.path,
    };
    return withFields({ ...fields, structured: structuredData(page, fields) }, body.filter(Boolean).join('\n\n'));
  };

  const texts = await inTurns([...pages.values()], 12, async (page): Promise<[string, string]> => {
    try {
      return [fileOf(page), await textOf(page)];
    } catch (error) {
      problems.push(error instanceof Error ? error.message : String(error));
      return [fileOf(page), withFields({ title: page.front.title }, '')];
    }
  });
  return Object.fromEntries(texts);
};
const APP = new Set(['/playground', '/search']);

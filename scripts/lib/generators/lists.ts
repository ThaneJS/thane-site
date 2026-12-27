/** Directives that list what the site has: the exports, the error codes, the recipes, the pages of an area */
import { existsSync } from 'node:fs';
import type { NavSection } from '../../../src/app/models/page.model.js';
import type { ApiEntry } from '../api.js';
import type { Page } from '../content.js';
import type { Example } from '../examples.js';
import { highlight } from '../highlight.js';
import type { DirectiveOutput } from '../markdown.js';
import { SITE, THANE_CLI, escapeHtml, hash, cached, compilerHash, kebab, readJson } from '../paths.js';
import { withoutDashes } from '../repo-docs.js';
import type { GlossaryTerm } from '../site.js';
import type { TutorialChapter } from '../tutorial.js';
import type { ErrorEntry } from './errors.js';
import { datasets, statOf } from '../data.js';
import { allRules } from './rules.js';
import { codeWindow } from '../windows.js';

export interface ListSources {
  page: Page;
  pages: Map<string, Page>;
  navigation: NavSection[];
  errors: ErrorEntry[];
  api: ApiEntry[];
  examples: Map<string, Example>;
  glossary: GlossaryTerm[];
  tutorial: TutorialChapter[];
  shownOn: Map<string, string[]>;
  linkFor: (code: string) => string | undefined;
}

interface Row {
  href: string;
  title: string;
  text: string;
  code?: boolean;
  badge?: string;
}

const asList = (rows: Row[], heading?: { title: string; id: string }): DirectiveOutput => ({
  html: `<section class="index" data-group>${heading ? `<h2 id="${heading.id}">${escapeHtml(heading.title)}</h2>` : ''}<ul class="index-list">${rows
    .map(
      (row) =>
        `<li><a href="${row.href}">${row.code ? `<code>${escapeHtml(row.title)}</code>` : escapeHtml(row.title)}</a>${row.badge ? ` <span class="badge">${escapeHtml(row.badge)}</span>` : ''}<span class="about">${escapeHtml(row.text)}</span></li>`,
    )
    .join('')}</ul></section>`,
  markdown: `${heading ? `## ${heading.title}\n\n` : ''}${rows.map((row) => `- [${row.code ? `\`${row.title}\`` : row.title}](${row.href}): ${row.text}`).join('\n')}`,
});

const together = (outputs: DirectiveOutput[], filter?: string): DirectiveOutput => {
  const inside = outputs.map(({ html }) => html).join('\n');
  return {
    html: filter
      ? `<div data-island="filter" data-label="${escapeHtml(filter)}"><div data-payload>${inside}</div></div>`
      : inside,
    markdown: outputs.map(({ markdown }) => markdown).join('\n\n'),
  };
};

const plain = (text: string): string =>
  withoutDashes(text)
    .replace(/`/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\{@link (\w+)\}/g, '$1');

interface Capability {
  id: string;
  group: string;
  name: string;
  status: 'built-in' | 'pattern' | 'not-supported';
  page: string;
  api: string[];
}
export const capabilities = (): Capability[] =>
  existsSync(`${SITE}/project/capabilities.json`) ? readJson<Capability[]>(`${SITE}/project/capabilities.json`) : [];

/** The benchmarks of the hub, each with the figure that stands for it */
const BENCHMARKS = [
  { path: '/benchmarks/js-framework-benchmark', stat: 'speed', dataset: 'js-framework-benchmark' },
  { path: '/benchmarks/app-size', stat: 'counter', dataset: 'app-size' },
  { path: '/benchmarks/agents', stat: 'agents', dataset: 'agent-benchmark' },
  { path: '/benchmarks/what-the-build-refuses', stat: 'refused', dataset: 'build-checks' },
  { path: '/benchmarks/prerendering', stat: 'prerendering', dataset: 'prerendering' },
];

const STATUS: Record<string, string> = {
  'built-in': 'Built in',
  'pattern': 'Pattern',
  'not-supported': 'Not supported',
};

const run = async (args: string[]): Promise<string> =>
  cached(`cli-${kebab(args.join('-'))}`, hash(compilerHash, args.join(' ')), async () => {
    const made = Bun.spawnSync(['bun', THANE_CLI, ...args], { cwd: SITE, env: { ...process.env, NO_COLOR: '1' } });
    return made.stdout.toString().trim();
  });

export const listOf = async (
  name: string,
  options: Record<string, string>,
  sources: ListSources,
): Promise<DirectiveOutput> => {
  const { pages, navigation, errors, api, examples, glossary, tutorial, shownOn, page } = sources;
  const about = (path: string): Row => {
    const found = pages.get(path);
    if (!found) throw new Error(`${page.file}: \`::${name}\` names ${path}, which is no page`);
    return { href: path, title: found.front.title, text: found.front.description };
  };
  switch (name) {
    case 'signature': {
      const entry = api.find((one) => one.name === options['argument']);
      if (!entry) throw new Error(`${page.file}: Thane exports no ${options['argument']}`);
      const { format } = await import('prettier');
      const declared = entry.signature
        .split(/\n(?=function |const |type |interface )/)
        .map((one) => (/^(type|interface)/.test(one) ? `export ${one}` : `export declare ${one}`))
        .join('\n');
      const code = (await format(declared, { parser: 'typescript', singleQuote: true, printWidth: 96 }))
        .trim()
        .replace(/^export (declare )?/gm, '');
      const title = `import { ${entry.name} } from '${entry.module}'`;
      return {
        html: `${await codeWindow({ id: `signature-${kebab(entry.name)}${entry.kind === 'type' ? '-type' : ''}`, kind: 'static', title: `Signature of ${entry.name}`, sides: [{ name: 'signature', label: 'Signature', files: [{ name: title, language: 'ts', code }] }] })}<p class="source-link">From <code>${entry.module}</code>. <a href="${entry.source}">Source of ${entry.name}</a></p>`,
        markdown: `\`\`\`ts\nimport { ${entry.name} } from '${entry.module}';\n\n${code}\n\`\`\`\n\n[Source](${entry.source})`,
      };
    }
    case 'api-list': {
      const groups: [string, string, (one: ApiEntry) => boolean][] = [
        ['From thane', 'thane', (one) => one.module === 'thane' && one.kind === 'value'],
        ['From thane/router', 'router', (one) => one.module === 'thane/router' && one.kind === 'value'],
        ['Types from thane', 'types', (one) => one.module === 'thane' && one.kind === 'type'],
        ['Types from thane/router', 'router-types', (one) => one.module === 'thane/router' && one.kind === 'type'],
      ];
      return together(
        groups.map(([title, id, match]) =>
          asList(
            api
              .filter(match)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((one) => ({
                href: one.path,
                title: one.name,
                code: true,
                text: pages.get(one.path)?.front.description ?? plain(one.summary),
              })),
            { title, id },
          ),
        ),
        'Filter the exports',
      );
    }
    case 'error-list': {
      const rows = (match: (one: ErrorEntry) => boolean): Row[] =>
        errors.filter(match).map((one) => ({
          href: one.path,
          title: one.code,
          code: true,
          text: one.title.replace(/^./, (first) => first.toUpperCase()),
          ...(one.severity === 'warning' ? { badge: 'Warning' } : {}),
        }));
      const number = (one: ErrorEntry): number => Number(one.code.slice(5));
      return together(
        [
          asList(
            rows((one) => number(one) >= 400),
            { title: 'State, components and data', id: 'rules' },
          ),
          asList(
            rows((one) => number(one) < 100),
            { title: 'Templates', id: 'templates' },
          ),
          asList(
            rows((one) => number(one) >= 200 && number(one) < 400),
            { title: 'The build itself', id: 'build' },
          ),
        ],
        'Filter by code or words',
      );
    }
    case 'rule-list': {
      const rules = allRules();
      const groups = new Map<string, Row[]>();
      for (const rule of rules) {
        const title = pages.get(rule.href.split('#')[0]!)!.front.title;
        groups.set(title, [...(groups.get(title) ?? []), { href: rule.href, title: rule.id, text: plain(rule.title) }]);
      }
      return together([...groups].map(([title, rows]) => asList(rows, { title, id: kebab(title) })));
    }
    case 'section-list': {
      // The pages of a section of the docs, by their groups
      const section = navigation.find((one) => one.id === options['argument']);
      if (!section) throw new Error(`${page.file}: there is no section ${options['argument']}`);
      return together(
        section.groups.map((group) =>
          asList(
            group.pages.map(({ href }) =>
              pages.has(href)
                ? about(href)
                : {
                    href,
                    title: 'Error codes',
                    text: 'Every code the build prints, with a failing example and its fix.',
                  },
            ),
            group.title ? { title: group.title, id: kebab(group.title) } : undefined,
          ),
        ),
        options['filter'],
      );
    }
    case 'docs-index':
      return together(
        navigation.map((section) => {
          const own = section.groups.flatMap((group) => group.pages);
          return {
            html: `<section class="docs-area" id="${section.id}"><h2>${section.title}</h2><ul>${own.map(({ href, title }) => `<li><a href="${href}">${escapeHtml(title)}</a></li>`).join('')}</ul></section>`,
            markdown: `## ${section.title}\n\n${own.map(({ href }) => (pages.has(href) ? `- [${about(href).title}](${href}): ${about(href).text}` : `- [Error codes](${href})`)).join('\n')}`,
          };
        }),
        'Filter the pages',
      );
    case 'pages': {
      const under = options['argument']!;
      const found = [...pages.values()].filter(
        (one) => one.path.startsWith(`${under}/`) && !one.path.includes('/charts/'),
      );
      if (options['sort'] === 'date') found.sort((a, b) => (b.front.date ?? '').localeCompare(a.front.date ?? ''));
      else found.sort((a, b) => (a.front.order ?? 1000) - (b.front.order ?? 1000));
      return asList(
        found.map((one) => ({
          href: one.path,
          title: one.front.title,
          text: one.front.description,
          ...(one.front.date ? { badge: one.front.date } : {}),
        })),
      );
    }
    case 'tutorial': {
      const steps = tutorial.flatMap((chapter) => chapter.steps);
      return {
        html: `<ol class="chapters">${tutorial
          .map(
            (chapter) =>
              `<li><h2 id="${chapter.id}">${escapeHtml(chapter.title)}</h2><p>${escapeHtml(chapter.description)}</p><ol start="${steps.indexOf(chapter.steps[0]!) + 1}">${chapter.steps
                .map(
                  (step) =>
                    `<li><a href="${step.path}">${escapeHtml(step.title)}</a>${step.challenge ? ' <span class="badge">Challenge</span>' : ''}</li>`,
                )
                .join('')}</ol></li>`,
          )
          .join('')}</ol>`,
        markdown: tutorial
          .map(
            (chapter) =>
              `## ${chapter.title}\n\n${chapter.description}\n\n${chapter.steps.map((step) => `- [${step.title}](${step.path}): ${step.description}`).join('\n')}`,
          )
          .join('\n\n'),
      };
    }
    case 'snippet-list': {
      const groups = new Map<string, Row[]>();
      const titles: Record<string, string> = {
        live: 'Running examples',
        change: 'Before and after',
        compare: 'Beside another framework',
        error: 'What the build refuses',
        static: 'Code',
      };
      for (const example of [...examples.values()].sort((a, b) => a.meta.title.localeCompare(b.meta.title))) {
        const title = titles[example.meta.kind]!;
        groups.set(title, [
          ...(groups.get(title) ?? []),
          { href: `/examples/snippets/${example.id}`, title: example.meta.title, text: example.meta.summary },
        ]);
      }
      return together(
        [...groups]
          .sort(([a], [b]) => Object.values(titles).indexOf(a) - Object.values(titles).indexOf(b))
          .map(([title, rows]) => asList(rows, { title, id: kebab(title) })),
        'Filter the examples',
      );
    }
    case 'shown-on': {
      const places = shownOn.get(options['argument']!) ?? [];
      if (places.length === 0) return { html: '', markdown: '' };
      const links = places.map((path) => about(path));
      return {
        html: `<p>It is part of ${links.map((one) => `<a href="${one.href}">${escapeHtml(one.title)}</a>`).join(', ')}.</p>`,
        markdown: `It is part of ${links.map((one) => `[${one.title}](${one.href})`).join(', ')}.`,
      };
    }
    case 'capability-list': {
      const all = capabilities();
      const groups = [...new Set(all.map((one) => one.group))];
      return together(
        groups.map((group) =>
          asList(
            all
              .filter((one) => one.group === group)
              .map((one) => ({
                href: one.page,
                title: one.name,
                text: pages.get(one.page.split('#')[0]!)?.front.description ?? '',
                badge: STATUS[one.status]!,
              })),
            { title: group, id: kebab(group) },
          ),
        ),
        'Filter the capabilities',
      );
    }
    case 'capability-areas': {
      const all = capabilities();
      const areas = readJson<{ title: string; href: string; text: string; groups: string[] }[]>(
        `${SITE}/content/areas.json`,
      ).map((area) => ({
        ...area,
        links: all.filter(
          (one) => area.groups.includes(one.group) && one.status === 'built-in' && one.page !== area.href,
        ),
      }));
      return {
        html: `<ul class="areas">${areas
          .map(
            (area) =>
              `<li><h3><a href="${area.href}">${area.title}</a></h3><p>${escapeHtml(area.text)}</p><p class="more">${area.links
                .slice(0, 4)
                .map((one) => `<a href="${one.page}">${escapeHtml(one.name)}</a>`)
                .join(' ')}</p></li>`,
          )
          .join('')}</ul>`,
        markdown: areas.map((area) => `- [${area.title}](${area.href}): ${area.text}`).join('\n'),
      };
    }
    case 'benchmark-cards': {
      const cards = BENCHMARKS.map(({ path, stat, dataset }) => {
        const { title, run: source, date } = datasets.get(dataset)!;
        const { prefix, value, decimals, suffix, sentence } = statOf(stat);
        return { path, title, source, date, figure: `${prefix}${value.toFixed(decimals)}${suffix}`, sentence };
      });
      return {
        html: `<ul class="cards">${cards
          .map(
            (one) =>
              `<li><h2><a href="${one.path}">${escapeHtml(one.title)}</a></h2><p class="card-figure">${one.figure}</p><p>${escapeHtml(one.sentence)}</p><p class="card-date">${escapeHtml(one.source)}, <time datetime="${one.date}">${one.date}</time></p></li>`,
          )
          .join('')}</ul>`,
        markdown: cards
          .map((one) => `- [${one.title}](${one.path}): ${one.figure} ${one.sentence} ${one.source}, ${one.date}.`)
          .join('\n'),
      };
    }
    case 'glossary':
      return {
        html: `<dl class="glossary">${glossary.map((one) => `<div><dt id="${one.id}">${escapeHtml(one.term)}</dt><dd>${escapeHtml(one.definition)}</dd></div>`).join('')}</dl>`,
        markdown: glossary.map((one) => `**${one.term}:** ${one.definition}`).join('\n\n'),
        anchors: glossary.map(({ id }) => id),
      };
    case 'cli-help': {
      const help = await run(['--help']);
      const code = await highlight(help, 'text');
      return {
        html: `<div class="code-window window"><pre tabindex="0" class="help plain" aria-label="Output of thane --help"><code>${code}</code></pre></div>`,
        markdown: `\`\`\`text\n${help}\n\`\`\``,
      };
    }
    default:
      throw new Error(`${page.file}: there is no directive \`::${name}\``);
  }
};

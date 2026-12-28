/** Text from Thane's own `docs/`, brought into the form of the site's pages */
import { site } from '../../site.config.js';
import { THANE_TEXTS, read } from './paths.js';

/** Where each file of `docs/` is on the site. A file that is not here is linked to on GitHub. */
const PLACES: Record<string, string> = {
  'README.md': '/docs',
  'getting-started.md': '/docs/start/quick-start',
  'signals.md': '/docs/guide/signals',
  'components.md': '/docs/guide/components',
  'templates.md': '/docs/guide/templates',
  'event-handling.md': '/docs/guide/events',
  'directives/README.md': '/docs/guide/conditionals',
  'directives/when.md': '/docs/guide/conditionals',
  'directives/repeat.md': '/docs/guide/lists',
  'async.md': '/docs/guide/loading-data',
  'routing.md': '/docs/guide/routing',
  'styling.md': '/docs/guide/styling',
  'state-management.md': '/docs/guide/shared-state',
  'api-reference.md': '/docs/reference/api',
  'cli.md': '/docs/reference/cli',
  'comparison.md': '/compare',
  'compiler.md': '/docs/concepts/how-the-compiler-works',
  'known-limitations.md': '/docs/concepts/known-limitations',
  'thane-for-agents.md': '/docs/agents/overview',
  'examples/e-commerce-app.md': '/examples/advanced-store',
  'benchmarks/agent-framework-benchmark.md': '/benchmarks/agents',
  'benchmarks/defects.md': '/benchmarks/defects',
  'benchmarks/reactivescript-scenarios.md': '/benchmarks/what-the-build-refuses',
  'lint-rules.md': '/errors',
  'reactivity-rules.md': '/docs/reference/reactivity-rules',
};

/** The groups of the reactivity rules, by the letters their ids start with */
export const RULE_GROUPS: { prefix: string; slug: string; title: string; heading: string }[] = [
  { prefix: 'sg', slug: 'rules-signals', title: 'Rules for signals', heading: 'Signals' },
  { prefix: 'tm', slug: 'rules-templates', title: 'Rules for templates and components', heading: 'Templates' },
  { prefix: 'cp', slug: 'rules-templates', title: 'Rules for templates and components', heading: 'Components' },
  {
    prefix: 'wh',
    slug: 'rules-conditionals-and-lists',
    title: 'Rules for conditionals and lists',
    heading: 'Conditionals',
  },
  { prefix: 'rp', slug: 'rules-conditionals-and-lists', title: 'Rules for conditionals and lists', heading: 'Lists' },
  { prefix: 'as', slug: 'rules-async-computeds', title: 'Rules for async computeds', heading: 'Async Computeds' },
  { prefix: 'ac', slug: 'rules-actions', title: 'Rules for actions', heading: 'Actions' },
];

export const linkFromDocs = (href: string, from: string): string => {
  // Thane's texts link to the site by its whole address: here that is a link inside it, which `check` follows
  if (href === site.url || href.startsWith(`${site.url}/`)) return href.slice(site.url.length) || '/';
  if (/^(https?:|mailto:)/.test(href)) {
    const code = /lint-rules\.md#(thane\d+)$/.exec(href)?.[1];
    return code ? `/errors/${code}` : href;
  }
  const [file = '', anchor = ''] = href.split('#');
  const folder = from.includes('/') ? from.slice(0, from.lastIndexOf('/')) : '';
  const parts = file ? [...folder.split('/').filter(Boolean)] : from.split('/');
  if (file) for (const part of file.split('/')) part === '..' ? parts.pop() : part !== '.' && parts.push(part);
  const target = parts.join('/');
  if (target === 'lint-rules.md' && /^thane\d+$/.test(anchor)) return `/errors/${anchor}`;
  const rule = /^([a-z]{2})-\d+$/.exec(anchor);
  if (target === 'reactivity-rules.md' && rule) {
    const group = RULE_GROUPS.find(({ prefix }) => prefix === rule[1]);
    if (group) return `/docs/reference/${group.slug}#${anchor}`;
  }
  const place = PLACES[target];
  // A section of the old file may be on another page now, so the link goes to the page
  if (place) return place;
  return `${site.repository}/blob/${site.branch}/${parts[0] === '..' || !target.includes('/') || !target.endsWith('.md') ? `docs/${target}` : `docs/${target}`}${anchor ? `#${anchor}` : ''}`;
};

/** A pair of long dashes sets something apart, and one alone goes on: a comma, or a colon */
export const withoutDashes = (text: string): string =>
  text
    .split(/(`[^`\n]*`)/)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .replace(/ — ([^—\n.;]+) — /g, ', $1, ')
            .replace(/ — /g, ': ')
            .replace(/—/g, '-')
            .replace(/(\d)–(\d)/g, '$1 to $2')
            .replace(/–/g, '-'),
    )
    .join('');

/**
 * Code with a backtick in it, written as `html\\`…\\``: Markdown knows no escape inside code, and ends it at the first one.
 * Two backticks around it are what it takes.
 */
const wholeCode = (line: string): string =>
  line.replace(
    /(?<!`)`((?:[^`\\]|\\[^`])*\\`(?:[^`\\]|\\.)*)`(?!`)/g,
    (_all, code: string) => `\`\` ${code.replaceAll('\\`', '`')} \`\``,
  );

export interface DocOptions {
  /** The file, from `docs/` */
  from: string;
  /** How much deeper its headings go here */
  shift?: number;
}

/** Markdown of `docs/` as Markdown of a page */
export const fromDocs = (text: string, { from, shift = 0 }: DocOptions): string => {
  const lines = text.replace(/<!--[\s\S]*?-->\n?/g, '').split('\n');
  const result: string[] = [];
  let fence = '';
  let anchor = '';
  for (const line of lines) {
    const mark = /^(`{3,}|~{3,})(\S*)(.*)$/.exec(line);
    if (fence) {
      if (mark && mark[1]!.startsWith(fence) && !mark[2]) fence = '';
      result.push(line);
      continue;
    }
    if (mark) {
      fence = mark[1]!;
      const language = { typescript: 'ts', bash: 'sh', javascript: 'js', jsonc: 'jsonc' }[mark[2]!] ?? mark[2]!;
      result.push(
        `${mark[1]}${language || 'text'} unchecked="From Thane's own docs, whose test suite checks every block"`,
      );
      continue;
    }
    const id = /^<a id="([^"]+)"><\/a>\s*$/.exec(line);
    if (id) {
      anchor = id[1]!;
      continue;
    }
    // Rules between parts, and the way back that ends each file
    if (/^---+$/.test(line) || line.startsWith('← [')) continue;
    const heading = /^(#{1,5}) (.*)$/.exec(line);
    if (heading) {
      result.push(
        `${'#'.repeat(Math.min(6, heading[1]!.length + shift))} ${withoutDashes(heading[2]!)}${anchor ? ` {#${anchor}}` : ''}`,
      );
      anchor = '';
      continue;
    }
    const linked = wholeCode(line).replace(
      /\]\(([^)\s]+)\)/g,
      (_all, href: string) => `](${linkFromDocs(href, from)})`,
    );
    result.push(withoutDashes(linked));
  }
  return result.join('\n').trim();
};

/** Puts parts of Thane's docs into a page: `::include benchmarks/x.md section="The Programs"` is what is under that heading */
export const withDocs = (text: string, where: string): string =>
  text.replace(/^::include (\S+) section="([^"]+)"$/gm, (_all, file: string, heading: string) => {
    const lines = docFile(file).split('\n');
    const start = lines.findIndex((line) => line.replace(/^#+ /, '') === heading && line.startsWith('#'));
    if (start === -1) throw new Error(`${where}: docs/${file} has no part "${heading}"`);
    const end = lines.findIndex((line, at) => at > start && /^#{1,6} /.test(line));
    return fromDocs(lines.slice(start + 1, end === -1 ? undefined : end).join('\n'), { from: file });
  });

export const docFile = (name: string): string => read(`${THANE_TEXTS}/docs/${name}`);

/** The part of a file between two headings of one level: `## Signals` up to the next `## ` */
export const sectionOf = (text: string, heading: RegExp, level: number): string => {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => heading.test(line));
  if (start === -1) throw new Error(`No heading matches ${heading}`);
  let fence = false;
  let end = start + 1;
  for (; end < lines.length; end++) {
    if (/^(```|~~~)/.test(lines[end]!)) fence = !fence;
    const found = !fence && /^(#{1,6}) /.exec(lines[end]!);
    if (found && found[1]!.length <= level) break;
  }
  // The anchor of the next heading is on the lines before it
  while (end > start && /^(\s*|<a id="[^"]+"><\/a>|---+)$/.test(lines[end - 1]!)) end--;
  return lines.slice(start, end).join('\n');
};

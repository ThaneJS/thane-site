/** A page for each code the build prints, from the entry of Thane's own list and an example that really fails */
import { existsSync } from 'node:fs';
import type { Page } from '../content.js';
import { SITE, readJson, thanePackage } from '../paths.js';
import { docFile, fromDocs, linkFromDocs, sectionOf } from '../repo-docs.js';
import { site } from '../../../site.config.js';

export interface ErrorEntry {
  code: string;
  /** Its name in Thane's list: `no-uncalled-signal`, or what the list calls it */
  name: string;
  severity: 'error' | 'warning';
  /** Its page */
  path: string;
  /** What the site calls it, in a few words */
  title: string;
  description: string;
  /** The entry, as Markdown of the site */
  body: string;
  /** The reactivity rules that name it */
  rules: { id: string; title: string; href: string }[];
}

interface Written {
  title: string;
  description: string;
  /** Why there is no example of it here */
  noExample?: string;
  keywords?: string[];
}

export const errorTexts = (): Record<string, Written> =>
  existsSync(`${SITE}/data/errors.json`) ? readJson<Record<string, Written>>(`${SITE}/data/errors.json`) : {};

export const errorEntries = (problems: string[]): ErrorEntry[] => {
  const text = docFile('lint-rules.md');
  const rulesText = docFile('reactivity-rules.md');
  const written = errorTexts();
  const rules = [...rulesText.matchAll(/^### ([A-Z]{2}-\d+)\. (.+)$/gm)].map((match) => ({
    id: match[1]!,
    title: match[2]!,
    at: match.index,
  }));
  const summary = new Map(
    [...text.matchAll(/^\| (THANE\d+) \| \[([^\]]+)\]\([^)]*\) \| (Error|Warning)/gm)].map((match) => [
      match[1]!,
      match,
    ]),
  );
  return [...text.matchAll(/^(#{2,3}) (THANE\d+) — (.+)$/gm)].map(([, marks, code = '', name = '']) => {
    const about = written[code];
    if (!about) problems.push(`data/errors.json has no entry for ${code}`);
    const section = sectionOf(text, new RegExp(`^${marks} ${code} — `), marks!.length);
    const lines = section.split('\n').slice(1);
    const severity =
      /\*\*Severity:\*\* Warning/.test(section) || summary.get(code)?.[3] === 'Warning' ? 'warning' : 'error';
    const body = fromDocs(lines.join('\n').replace(/^\*\*Severity:\*\*.*\n/m, ''), {
      from: 'lint-rules.md',
      shift: marks!.length === 2 ? 0 : -1,
    });
    return {
      code,
      name,
      severity,
      path: `/errors/${code.toLowerCase()}`,
      title: about?.title ?? name,
      description: about?.description ?? `What the build means by ${code}, and what to write instead.`,
      body,
      rules: rules
        .filter((rule, index) => rulesText.slice(rule.at, rules[index + 1]?.at ?? rulesText.length).includes(code))
        .map(({ id, title }) => ({
          id,
          title,
          href: linkFromDocs(`reactivity-rules.md#${id.toLowerCase()}`, 'lint-rules.md'),
        })),
    };
  });
};

export const errorPages = (entries: ErrorEntry[], exampleIds: Set<string>, problems: string[]): Page[] => {
  const written = errorTexts();
  return entries.map((entry) => {
    const id = entry.code.toLowerCase();
    const none = written[entry.code]?.noExample;
    if (!exampleIds.has(id) && !none)
      problems.push(`data/examples/snippets/${id} is missing: ${entry.code} has no example that fails`);
    const more = [...exampleIds].filter((one) => one.startsWith(`${id}-`)).sort();
    const body = [
      exampleIds.has(id)
        ? `## What it looks like {#example}\n\nThe build prints this for the code beside it. Apply the fix to see it run.\n\n<Example id="${id}" />`
        : `## No example here {#example}\n\n${none ?? ''}`,
      `## Why the build refuses it {#why}\n\n${entry.body}`,
      ...(more.length > 0
        ? [`## Other forms {#other-forms}\n\n${more.map((one) => `<Example id="${one}" />`).join('\n\n')}`]
        : []),
      ...(entry.rules.length > 0
        ? [
            `## The rules behind it {#rules}\n\n${entry.rules.map((rule) => `- [${rule.id}](${rule.href}): ${fromDocs(rule.title, { from: 'reactivity-rules.md' })}`).join('\n')}`,
          ]
        : []),
    ].join('\n\n');
    return {
      path: entry.path,
      section: 'errors',
      front: {
        title: `${entry.code}: ${entry.title}`,
        description: entry.description,
        kind: 'error',
        layout: 'docs',
        checked: '',
        keywords: [entry.code, entry.name, ...(written[entry.code]?.keywords ?? [])],
        related: ['/errors', '/docs/reference/reactivity-rules'],
      },
      body,
      edit: `${site.repository}/edit/${site.branch}/docs/lint-rules.md`,
      file: `docs/lint-rules.md (${entry.code}, Thane ${thanePackage.version})`,
      generated: true,
    };
  });
};

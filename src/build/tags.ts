/**
 * The short tags of the texts. An author writes `<Example id="counter" />`, and the build puts there what the example
 * is: its code, what the build says of it and how to run it. A tag that is not here is a component of the app.
 */
import { site } from '../../site.config.js';
import type { ApiEntry } from './api.js';
import { chartOf, datasets, race, statOf } from './data.js';
import type { Example } from './examples.js';
import { exampleApp } from './example-apps.js';
import {
  apiList,
  benchmarkCards,
  capabilityAreas,
  chapters,
  docsIndex,
  errorList,
  exampleAppCards,
  pagesOf,
  ruleList,
  snippetList,
} from './lists.js';
import { component, fence, piecesOf, readProps, windowOfFence } from './markdown.js';
import { SITE, THANE_CLI, cached, compilerHash, hash, kebab } from './paths.js';
import { docsPart } from './repo-docs.js';
import type { Page } from './content.js';
import type { Site } from './site.js';
import { compiledWindow, exampleWindow } from './windows.js';

type Tag = (props: Record<string, string>, site: Site, page: Page) => string | Promise<string>;

const exampleOf = ({ examples }: Site, { file }: Page, id = ''): Example => {
  const example = examples.get(id);
  if (!example) throw new Error(`${file}: there is no example ${id}, or it does not build`);
  return example;
};

const signature = async (entry: ApiEntry): Promise<string> => {
  const code = await cached(`signature-${entry.name}`, hash(entry.signature, 'v1'), async () => {
    const { format } = await import('prettier');
    const declared = entry.signature
      .split(/\n(?=function |const |type |interface )/)
      .map((one) => (/^(type|interface)/.test(one) ? `export ${one}` : `export declare ${one}`))
      .join('\n');
    const formatted = await format(declared, { parser: 'typescript', singleQuote: true, printWidth: 96 });
    return formatted.trim().replace(/^export (declare )?/gm, '');
  });
  const title = `import { ${entry.name} } from '${entry.module}'`;
  return `${windowOfFence({ language: 'ts', info: `title="${title}" unchecked="a signature"`, code }, `signature-${kebab(entry.name)}-${entry.kind}`, entry.name)}\n\nFrom \`${entry.module}\`. [Source of ${entry.name}](${entry.source})`;
};

/** What a coding agent is told, for a task of the reader's */
const promptFor = (what = 'this app', details = ''): string =>
  `Build ${what} with Thane, the TypeScript UI framework.

1. Read the guide at ${site.url}/AGENTS.md. It has every form Thane accepts.
2. Start with \`bunx thane init\`, and write the app in src/app/.
3. Run \`thane check\` after every change. Each error has a \`fix:\` line that says what to write.
4. The work is done when \`thane check\` prints "Check passed." and \`thane build --prod\` succeeds.${details ? `\n\n${details}` : ''}`;

const TAGS: Record<string, Tag> = {
  Example: ({ id, codeOnly, wrapped }, all, page) =>
    exampleWindow(exampleOf(all, page, id), { codeOnly: codeOnly === 'true', wrapped: wrapped === 'true' }),
  Compiled: ({ id }, all, page) => compiledWindow(exampleOf(all, page, id)),
  Signature: ({ of }, { api }, { file }) => {
    const entry = api.find(({ name }) => name === of);
    if (!entry) throw new Error(`${file}: Thane exports no ${of}`);
    return signature(entry);
  },
  Chart: ({ id = '' }) => component('BarChart', { chart: chartOf(id) }),
  Stat: ({ id = '' }) => component('StatTile', { stat: statOf(id) }),
  ReplayRace: () => component('ReplayRace', { race: race() }),
  CopyPrompt: ({ title = 'Build this with an agent', what, details }) =>
    component('CopyPrompt', { title }, fence('text', promptFor(what, details))),
  ExampleApp: ({ id = '' }) => exampleApp(id),
  AppCards: () => exampleAppCards(),
  BenchmarkCards: () => benchmarkCards(),
  CapabilityAreas: () => capabilityAreas(),
  ApiList: (_props, all) => apiList(all),
  ErrorList: (_props, all) => errorList(all),
  RuleList: (_props, all) => ruleList(all),
  SnippetList: (_props, all) => snippetList(all),
  DocsIndex: (_props, all) => docsIndex(all),
  Chapters: (_props, all) => chapters(all),
  PagesOf: ({ folder = '', newestFirst }, all) => pagesOf(all, folder, newestFirst === 'true'),
  Glossary: (_props, { glossary }) =>
    glossary.map(({ id, term, definition }) => `## ${term} {#${id}}\n\n${definition}`).join('\n\n'),
  History: ({ of = '' }, _all, { file }) => {
    const history = datasets.get(of)?.history;
    if (!history) throw new Error(`${file}: data/figures/${of}.json has no history`);
    const rows = history.map(
      (one) =>
        `| [${one.run}](${one.source}) | ${one.score.toFixed(2)} | ${one.placeWithoutNote} of ${one.entriesWithoutNote} | ${one.place} of ${one.entries} |`,
    );
    return `| Run | Thane's score | Place without a note | Place of all |\n| --- | ---: | ---: | ---: |\n${rows.join('\n')}`;
  },
  CliHelp: async () => {
    const help = await cached('cli-help', compilerHash, () => {
      const { stdout } = Bun.spawnSync(['bun', THANE_CLI, '--help'], {
        cwd: SITE,
        env: { ...process.env, NO_COLOR: '1' },
      });
      return Promise.resolve(stdout.toString().trim());
    });
    return windowOfFence({ language: 'text', info: 'title="thane --help"', code: help }, 'help', 'thane --help');
  },
  FromDocs: ({ file = '', section = '' }, _all, page) => docsPart(file, section, page.file),
};

const TAG = /^<([A-Z]\w*)((?:\s+[a-z]\w*(?:="[^"]*")?)*)\s*\/>$/;

/** The examples that a text shows, by their ids */
export const examplesIn = (text: string): string[] =>
  [...text.matchAll(/^<(?:Example|Compiled) id="([\w-]+)"/gm)].map(([, id]) => id!);

/** A text as Thane's build gets it: `line` is asked for each line of its own words */
export const filled = async (text: string, all: Site, page: Page, line: (text: string) => string): Promise<string> => {
  const written: string[] = [];
  let blocks = 0;
  for (const piece of piecesOf(text, page.file)) {
    if (!('line' in piece)) {
      written.push('', windowOfFence(piece, `block-${++blocks}`, page.file), '');
      continue;
    }
    const [, name = '', props = ''] = TAG.exec(piece.line) ?? [];
    const tag = TAGS[name];
    if (!tag) written.push(line(piece.line));
    // A tag may give a text of its own, with blocks of code in it: those of Thane's docs
    else {
      const made = await tag(readProps(props), all, page);
      written.push('', name === 'FromDocs' ? await filled(made, all, page, line) : made, '');
    }
  }
  return written.join('\n').replace(/\n{3,}/g, '\n\n');
};

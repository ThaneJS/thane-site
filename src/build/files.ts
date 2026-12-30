/** The files of the site that are no pages: what the app loads, and what agents, scripts and the host read */
import { filesIn } from 'thane/build';
import { site as about } from '../../site.config.js';
import type { SiteData } from '../app/models/Page.js';
import { zip } from '../app/services/Zip.js';
import { appIds } from './apps.js';
import { csv, datasets } from './data.js';
import { appOf } from './example-apps.js';
import { projectOf } from './examples.js';
import { iconStyles } from './icons.js';
import { SITE, THANE, WORK, read, readJson, thanePackage, write } from './paths.js';
import { playgroundFiles } from './playground.js';
import { searchFiles } from './search.js';
import type { Site } from './site.js';
import { moduleAddress } from './windows.js';

export type SiteFiles = Record<`/${string}`, string | Uint8Array>;

const json = (value: unknown): string => `${JSON.stringify(value, null, 1)}\n`;

const minified = async (name: string, css: string): Promise<string> => {
  const file = `${WORK}/styles/${name}.css`;
  write(file, css);
  const built = await Bun.build({ entrypoints: [file], minify: true, external: ['/fonts/*'] });
  if (!built.success) throw new Error(`${name}.css does not build: ${built.logs.join('\n')}`);
  return built.outputs[0]!.text();
};

/** The one stylesheet of the site, and the one that every example starts from */
const styles = async (): Promise<SiteFiles> => {
  const css = filesIn('src/styles/[0-9]-*.css').map(({ text }) => text);
  return {
    '/site.css': await minified('site', `${css.join('\n')}\n${iconStyles()}`),
    '/example.css': await minified('example', filesIn('src/styles/example.css')[0]!.text),
  };
};

/** What the pages run: a module for each side of an example, and the built site of one in a frame */
const examples = (site: Site): SiteFiles => {
  const files: SiteFiles = {};
  for (const example of site.examples.values()) {
    for (const side of example.sides) {
      for (const [file, text] of Object.entries(side.site ?? {})) files[`/x/${example.id}/${file}`] = text;
      if (side.module && !side.site) files[moduleAddress(example, side) as `/${string}`] = side.module.code;
    }
  }
  return files;
};

/** The example apps: each built, as its files for the playground, and as a zip */
const apps = async ({ problems }: Site): Promise<SiteFiles> => {
  const files: SiteFiles = {};
  for (const id of appIds()) {
    const app = await appOf(id).catch((error: unknown) => void problems.push(String(error)));
    if (!app) continue;
    for (const [file, text] of Object.entries(app.site)) files[`/apps/${id}/${file}`] = text;
    for (const [file, bytes] of Object.entries(app.pictures))
      files[`/apps/${id}/${file.replace(/^public\//, '')}`] = bytes;
    files[`/apps/${id}.json`] = JSON.stringify({ id, title: app.title, files: app.files });
    files[`/apps/${id}.zip`] = zip({ ...app.files, ...app.pictures }, id);
  }
  return files;
};

export const INTRO = `# Thane

> Thane is a TypeScript UI framework. Its build refuses reactive mistakes: if it builds, it updates. A component is a function that runs once, its state is signals, and its template is an \`html\` tagged template that is compiled away.

Thane is newer than most models' training. Read ${about.url}/AGENTS.md before you write Thane code: it has every form the build accepts. After each change run \`thane check\`, and read the \`fix:\` line of each error. These pages describe Thane ${thanePackage.version}.
`;

/** Where an agent starts: the guide first, and then the pages by what they are for */
const forAgents = ({ pages, navigation }: Site): SiteFiles => {
  const guide = `<!-- Thane ${thanePackage.version}. The same guide is in the package: node_modules/thane/AGENTS.md -->\n\n${read(`${THANE}/AGENTS.md`)}`;
  const line = (path: string): string => {
    const { title, description } = pages.get(path)!.front;
    return `- [${title}](${about.url}${path}.md): ${description}`;
  };
  const paths = [...pages.keys()].filter((path) => !/^\/(examples\/snippets|benchmarks\/charts)\//.test(path));
  const listed: [title: string, paths: string[]][] = [
    ...navigation.map(({ title, groups }): [string, string[]] => [
      title,
      groups.flatMap((group) => group.pages.map(({ href }) => href)).filter((href) => href.startsWith('/docs/')),
    ]),
    ...(
      [
        ['Error codes', '/errors'],
        ['Tutorial', '/learn'],
        ['Example apps', '/examples'],
        ['Benchmarks', '/benchmarks'],
        ['Comparisons', '/compare'],
        ['Blog', '/blog'],
      ] as const
    ).map(([title, folder]): [string, string[]] => [
      title,
      paths.filter((path) => path === folder || path.startsWith(`${folder}/`)),
    ]),
  ];
  return {
    // `/AGENTS.md` leads here: beside `agents.md`, the Markdown of `/agents`, it would be one file on Windows and macOS
    '/agents-guide.md': guide,
    '/llms-small.txt': guide,
    '/llms.txt': `${INTRO}
## Start here

- [The guide for agents](${about.url}/AGENTS.md): every accepted form, how to run and check, errors and fixes. About 3,000 words. The same text is at ${about.url}/llms-small.txt.
- [Guides, recipes and reference in one file](${about.url}/llms-medium.txt): for a task that needs more than the guide.
- [Every page of the docs in one file](${about.url}/llms-full.txt): large.
- [All exports as JSON](${about.url}/api.json), [all error codes](${about.url}/errors.json), [all examples with their files](${about.url}/examples.json).
- Every page of the site is Markdown at its address with \`.md\`.

${listed.map(([title, some]) => `## ${title}\n\n${some.map(line).join('\n')}`).join('\n\n')}
`,
  };
};

/** What the site knows, for a program */
const data = (site: Site): SiteFiles => {
  const files: SiteFiles = {};
  files['/api.json'] = json({
    thane: thanePackage.version,
    exports: site.api.map(({ name, module, kind, signature, summary, path, source }) => ({
      name,
      module,
      kind,
      signature,
      summary,
      since: site.pages.get(path)?.front.since ?? thanePackage.version,
      deprecated: false,
      url: `${about.url}${path}`,
      source,
    })),
  });
  files['/errors.json'] = json({
    thane: thanePackage.version,
    errors: site.errors.map(({ code, name, severity, title, description, path }) => {
      const example = [...site.examples.values()].find(({ meta }) => meta.code === code);
      const failing = example?.sides[0]?.diagnostics.find((one) => one.code === code);
      return {
        code,
        name,
        severity,
        title,
        cause: description,
        message: failing?.message ?? null,
        fix: failing?.fix ?? null,
        url: `${about.url}${path}`,
      };
    }),
  });
  files['/examples.json'] = json({
    thane: thanePackage.version,
    examples: [...site.examples.values()]
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .map((one) => ({
        id: one.id,
        title: one.meta.title,
        summary: one.meta.summary,
        kind: one.meta.kind,
        ...(one.meta.code ? { code: one.meta.code } : {}),
        url: `${about.url}/examples/snippets/${one.id}`,
        pages: (site.shownOn.get(one.id) ?? []).map((path) => `${about.url}${path}`),
        files: projectOf(one),
      })),
  });
  for (const dataset of datasets.values()) {
    files[`/data/${dataset.id}.json`] = json(dataset);
    files[`/data/${dataset.id}.csv`] = csv(dataset);
  }
  files['/data/index.json'] = json(
    [...datasets.values()].map(({ id, title, run, date, source }) => ({
      id,
      title,
      run,
      date,
      source,
      json: `${about.url}/data/${id}.json`,
      csv: `${about.url}/data/${id}.csv`,
    })),
  );
  return files;
};

/** Addresses that pages have had: each still leads to its page */
const redirects = ({ pages }: Site): string => {
  const moved = readJson<{ from: string; to: string }[]>(`${SITE}/data/redirects.json`);
  for (const { path, front } of pages.values())
    for (const from of front.redirectFrom ?? []) moved.push({ from, to: path });
  return `${moved.map(({ from, to }) => `${from} ${to} 301`).join('\n')}\n/AGENTS.md /agents-guide.md 200\n`;
};

export const siteFiles = async (site: Site, texts: Record<string, string>): Promise<SiteFiles> => {
  const { navigation, glossary } = site;
  const shared: SiteData = {
    navigation,
    terms: Object.fromEntries(glossary.map(({ id, definition }) => [id, definition])),
  };
  const search = searchFiles(site, texts);
  return {
    '/site.json': JSON.stringify(shared),
    '/_search/index.json': JSON.stringify(search.index),
    '/_search/texts.json': JSON.stringify(search.texts),
    '/_redirects': redirects(site),
    ...(await styles()),
    ...examples(site),
    ...(await apps(site)),
    ...(await playgroundFiles(site)),
    ...forAgents(site),
    ...data(site),
  };
};

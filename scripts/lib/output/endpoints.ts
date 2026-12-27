/** What the site serves to agents, crawlers and feed readers: Markdown, JSON and XML beside the pages */
import { site } from '../../../site.config.js';
import type { PageData } from '../../../src/app/models/page.model.js';
import { csv, datasets } from '../data.js';
import { projectOf } from '../examples.js';
import { PUBLIC, THANE, escapeHtml, read, thanePackage, write } from '../paths.js';
import type { BuiltPage, Site } from '../site.js';

const absolute = (text: string): string =>
  text
    .replace(/\]\((\/[^)\s]*)\)/g, (_all, path: string) => {
      const [address = '', anchor] = path.split('#');
      // A link in Markdown leads to Markdown, for whoever reads without a browser
      const page = /\.\w+$/.test(address) || /^\/(playground|search|learn)\b/.test(address);
      return `](${site.url}${address === '/' ? '/index' : address}${page ? '' : '.md'}${anchor ? `#${anchor}` : ''})`;
    })
    .replaceAll('{site}', site.url);

/** A page as Markdown: the text it was written in, with its examples in full */
export const twinOf = ({ page, data, rendered }: BuiltPage): string => {
  const front = [
    `title: ${JSON.stringify(data.title)}`,
    `description: ${JSON.stringify(data.description)}`,
    `url: ${data.canonical}`,
    `thane: ${JSON.stringify(thanePackage.version)}`,
    ...(data.status ? [`status: ${data.status}`] : []),
    ...(data.since ? [`since: ${JSON.stringify(data.since)}`] : []),
    ...(data.checkedDate ? [`checked: ${data.checkedDate}`] : []),
    ...(data.date ? [`date: ${data.date}`] : []),
  ];
  const coming = page.front.comingFrom
    ? `\n\n## Coming from another framework\n\n${Object.entries(page.front.comingFrom)
        .map(([name, text]) => `- ${name[0]!.toUpperCase()}${name.slice(1)}: ${text}`)
        .join('\n')}`
    : '';
  const related =
    data.related.length > 0
      ? `\n\n## Related\n\n${data.related.map((one) => `- [${one.title}](${one.href}): ${one.description}`).join('\n')}`
      : '';
  const body = rendered.markdown
    .replace(/[ \t]*\{#[\w.-]+\}[ \t]*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return absolute(
    `---\n${front.join('\n')}\n---\n\n# ${data.heading ?? data.title}\n\n${data.description}\n\n${body}${coming}${related}\n`,
  );
};

const intro = `# Thane

> Thane is a TypeScript UI framework. Its build refuses reactive mistakes: if it builds, it updates. A component is a function that runs once, its state is signals, and its template is an \`html\` tagged template that is compiled away.

Thane is newer than most models' training. Read ${site.url}/AGENTS.md before you write Thane code: it has every form the build accepts. After each change run \`thane check\`, and read the \`fix:\` line of each error. These pages describe Thane ${thanePackage.version}.
`;

const line = ({ data }: BuiltPage): string => `- [${data.title}](${site.url}${data.twin}): ${data.description}`;

/** Every page in the order it is read in */
const inReadingOrder = (loaded: Site, built: BuiltPage[]): BuiltPage[] => {
  const byPath = new Map(built.map((one) => [one.data.path, one]));
  const order = loaded.navigation.flatMap((section) => section.groups.flatMap((group) => group.pages));
  const first = order.map(({ href }) => byPath.get(href)).filter((one) => one !== undefined);
  return [...new Set([...first, ...built])];
};

export const writeTexts = (loaded: Site, built: BuiltPage[]): void => {
  const pages = inReadingOrder(loaded, built).filter(({ page }) => !page.front.robots?.includes('noindex'));
  const twins = new Map(built.map((one) => [one.data.path, twinOf(one)]));
  for (const one of built) write(`${PUBLIC}${one.data.twin}`, twins.get(one.data.path)!);

  const guide = read(`${THANE}/AGENTS.md`);
  const versioned = `<!-- Thane ${thanePackage.version}. The same guide is in the package: node_modules/thane/AGENTS.md -->\n\n${guide}`;
  // `/AGENTS.md` leads here: beside `agents.md`, the Markdown of `/agents`, it would be one file on Windows and macOS
  write(`${PUBLIC}/agents-guide.md`, versioned);
  write(`${PUBLIC}/llms-small.txt`, versioned);

  const groups: [title: string, test: (data: PageData) => boolean][] = [
    ...loaded.navigation.map((section): [string, (data: PageData) => boolean] => [
      section.title,
      (data) => data.path.startsWith(`/docs/${section.id}/`),
    ]),
    ['Error codes', (data) => data.path.startsWith('/errors')],
    ['Tutorial', (data) => data.path.startsWith('/learn')],
    ['Example apps', (data) => data.path.startsWith('/examples') && !data.path.startsWith('/examples/snippets')],
    ['Benchmarks', (data) => data.path.startsWith('/benchmarks') && !data.path.startsWith('/benchmarks/charts/')],
    ['Comparisons', (data) => data.path.startsWith('/compare')],
    ['Blog', (data) => data.path.startsWith('/blog/')],
  ];
  const listed = groups
    .map(([title, test]) => ({ title, lines: pages.filter(({ data }) => test(data)).map(line) }))
    .filter(({ lines }) => lines.length > 0);
  write(
    `${PUBLIC}/llms.txt`,
    `${intro}
## Start here

- [The guide for agents](${site.url}/AGENTS.md): every accepted form, how to run and check, errors and fixes. About 3,000 words. The same text is at ${site.url}/llms-small.txt.
- [Guides, recipes and reference in one file](${site.url}/llms-medium.txt): for a task that needs more than the guide.
- [Every page of the docs in one file](${site.url}/llms-full.txt): large.
- [All exports as JSON](${site.url}/api.json), [all error codes](${site.url}/errors.json), [all examples with their files](${site.url}/examples.json).
- Every page of the site is Markdown at its address with \`.md\`, or with the header \`Accept: text/markdown\`.

${listed.map(({ title, lines }) => `## ${title}\n\n${lines.join('\n')}`).join('\n\n')}
`,
  );

  const whole = (test: (data: PageData) => boolean): string =>
    pages
      .filter(({ data }) => test(data))
      .map(({ data }) => twins.get(data.path)!)
      .join('\n\n');
  const middle = /^\/docs\/(guide|recipes|reference)\//;
  write(`${PUBLIC}/llms-medium.txt`, `${intro}\n${whole((data) => middle.test(data.path))}`);
  write(`${PUBLIC}/llms-full.txt`, `${intro}\n${whole((data) => /^\/(docs|errors)\//.test(data.path))}`);
};

const json = (value: unknown): string => `${JSON.stringify(value, null, 1)}\n`;

export const writeData = (loaded: Site, built: BuiltPage[]): void => {
  const byPath = new Map(built.map((one) => [one.data.path, one.data]));
  write(
    `${PUBLIC}/api.json`,
    json({
      thane: thanePackage.version,
      exports: loaded.api.map((one) => ({
        name: one.name,
        module: one.module,
        kind: one.kind,
        signature: one.signature,
        summary: one.summary,
        since: byPath.get(one.path)?.since ?? thanePackage.version,
        deprecated: false,
        url: `${site.url}${one.path}`,
        source: one.source,
      })),
    }),
  );
  write(
    `${PUBLIC}/errors.json`,
    json({
      thane: thanePackage.version,
      errors: loaded.errors.map((one) => {
        const example = [...loaded.examples.values()].find(({ meta }) => meta.code === one.code);
        const failing = example?.sides[0]?.diagnostics.find(({ code }) => code === one.code);
        return {
          code: one.code,
          name: one.name,
          severity: one.severity,
          title: one.title,
          cause: one.description,
          message: failing?.message ?? null,
          fix: failing?.fix ?? null,
          url: `${site.url}${one.path}`,
        };
      }),
    }),
  );
  write(
    `${PUBLIC}/examples.json`,
    json({
      thane: thanePackage.version,
      examples: [...loaded.examples.values()]
        .sort((a, b) => (a.id < b.id ? -1 : 1))
        .map((one) => ({
          id: one.id,
          title: one.meta.title,
          summary: one.meta.summary,
          kind: one.meta.kind,
          ...(one.meta.code ? { code: one.meta.code } : {}),
          url: `${site.url}/examples/snippets/${one.id}`,
          pages: (loaded.shownOn.get(one.id) ?? []).map((path) => `${site.url}${path}`),
          files: projectOf(one),
        })),
    }),
  );
  for (const dataset of datasets.values()) {
    write(`${PUBLIC}/data/${dataset.id}.json`, json(dataset));
    write(`${PUBLIC}/data/${dataset.id}.csv`, csv(dataset));
  }
  write(
    `${PUBLIC}/data/index.json`,
    json(
      [...datasets.values()].map(({ id, title, run, date, source }) => ({
        id,
        title,
        run,
        date,
        source,
        json: `${site.url}/data/${id}.json`,
        csv: `${site.url}/data/${id}.csv`,
      })),
    ),
  );
};

export const writeFeeds = (built: BuiltPage[], changed: (built: BuiltPage) => string): void => {
  const indexed = built.filter(({ page }) => !page.front.robots?.includes('noindex'));
  write(
    `${PUBLIC}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
      ...indexed.map((one) => ({ url: one.data.canonical, date: changed(one) })),
      { url: `${site.url}/playground`, date: '' },
    ]
      .map(({ url, date }) => `<url><loc>${escapeHtml(url)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`)
      .join('\n')}\n</urlset>\n`,
  );
  write(
    `${PUBLIC}/robots.txt`,
    `# Crawlers of search engines and of AI are welcome: being read is what the site is for\nUser-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
  );
  const posts = built
    .filter(({ data }) => data.kind === 'post' && data.date)
    .sort((a, b) => (a.data.date! < b.data.date! ? 1 : -1));
  const day = (date: string): string => new Date(`${date}T08:00:00Z`).toUTCString();
  write(
    `${PUBLIC}/rss.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n<channel>\n<title>Thane blog</title>\n<link>${site.url}/blog</link>\n<description>Releases and write-ups of Thane, the TypeScript UI framework.</description>\n<language>${site.language}</language>\n<image><url>${site.url}/icons/icon-192.png</url><title>Thane blog</title><link>${site.url}/blog</link></image>\n<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>\n${posts
      .map(
        ({ data }) =>
          `<item><title>${escapeHtml(data.title)}</title><link>${data.canonical}</link><guid>${data.canonical}</guid><pubDate>${day(data.date!)}</pubDate><dc:creator>${escapeHtml(data.author ?? site.author)}</dc:creator><description>${escapeHtml(data.description)}</description></item>`,
      )
      .join('\n')}\n</channel>\n</rss>\n`,
  );
};

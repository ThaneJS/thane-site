/**
 * Builds the site into `dist/`: Thane's own build of the app, and a file for each address with its whole text.
 *
 *   bun run build                      everything
 *   bun run build --only /docs/guide   the pages under an address, which is quicker while one works on them. It can be
 *                                      given more than once
 *   bun run build --draft              goes on when something is wrong with the content, and says what
 *   bun run build --no-images          without the preview images of the pages
 */
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { moduleAddress } from './lib/directives.js';
import { DIST, PUBLIC, removeOthers, write } from './lib/paths.js';
import { buildPages, changedDays, writePublic } from './lib/output/public.js';
import { imageTags, pageHead } from './lib/output/heads.js';
import { openPages } from './lib/output/open-pages.js';
import { headersFile, redirectsFile } from './lib/output/host-files.js';
import { readScripts } from './lib/output/scripts.js';
import { cardsOf, makeImages, PLAYGROUND_EXAMPLE } from './lib/output/social-images.js';
import { buildApp, plainPage } from './lib/output/thane-build.js';
import { fragmentOf, loadSite } from './lib/site.js';

const options = process.argv.slice(2);
// Git Bash makes a Windows path of `/docs`, so `docs` is taken as well
const only = options.flatMap((one, at) => (options[at - 1] === '--only' ? [`/${one.replace(/^\/+/, '')}`] : []));
const draft = options.includes('--draft') || only.length > 0;
const images = !options.includes('--no-images');

let last = performance.now();
const say = (text: string): void => {
  console.log(`${text.padEnd(64)}${((performance.now() - last) / 1000).toFixed(1)} s`);
  last = performance.now();
};
const problems: string[] = [];
const stopAtProblems = (): void => {
  if (problems.length === 0) return;
  for (const one of new Set(problems)) console.error(`✗ ${one}`);
  if (!draft) {
    console.error(`${new Set(problems).size} problems: the site is not built`);
    process.exit(1);
  }
};

const loaded = await loadSite();
problems.push(...loaded.problems);
say(`${loaded.examples.size} examples`);

const { built, problems: found } = await buildPages(loaded);
problems.push(...found);
say(`${built.length} pages`);
stopAtProblems();
problems.length = 0;

const changed = changedDays();
problems.push(...(await writePublic(loaded, built)).problems);
removeOthers(PUBLIC);
say('Files beside the pages');

await buildApp();
say('The app');

// What each page weighs is known now, and each page's file and its fragment say it
const scripts = readScripts();
const plain = plainPage();
const shell = scripts.startOf(plain);
const ISLAND_CHUNKS: Record<string, string> = {
  code: 'code-window.component',
  shell: 'shell-block.component',
  chart: 'chart.component',
  stat: 'stat-tile.component',
  race: 'replay-race.component',
  device: 'device-run.component',
  prompt: 'copy-prompt.component',
  filter: 'list-filter.component',
  app: 'app-window.component',
  tutorial: 'tutorial.component',
};
const cards = images ? await cardsOf(built, loaded) : undefined;
const modules = new Map<string, number>();
for (const example of loaded.examples.values())
  for (const side of example.sides)
    if (side.module && !side.site) modules.set(moduleAddress(example, side), side.module.gzip);

const inRange = (path: string): boolean =>
  only.length === 0 || only.some((one) => path === one || path.startsWith(`${one}/`));
const written = built.filter(({ data }) => inRange(data.path));
for (const one of built) {
  const { data, rendered } = one;
  const islands = new Set([...rendered.html.matchAll(/data-island="(\w+)"/g)].map((match) => match[1]!));
  const examples = [...modules].filter(([address]) => rendered.html.includes(address)).map(([, gzip]) => gzip);
  const bytes =
    scripts.weigh([...shell, ...[...islands].map((name) => scripts.chunk(ISLAND_CHUNKS[name]!))]) +
    examples.reduce((sum, size) => sum + size, 0);
  data.script = (bytes / 1000).toFixed(0);
  if (cards) data.image = cards.get(data.path)!.path;
  write(`${DIST}/_content${data.path === '/' ? '/index' : data.path}.html`, fragmentOf(one));
}
const fileOf = (path: string): string => (path === '/' ? 'index.html' : `${path.slice(1)}/index.html`);
for (const one of written) {
  const head = pageHead(one, cards?.get(one.data.path), changed(one));
  write(
    `${DIST}/${fileOf(one.data.path)}`,
    plain
      .replace('</head>', () => `${head}<meta name="building"></head>`)
      .replace(/<body[^>]*>/, (body) => `${body}${fragmentOf(one)}`),
  );
}
say(`${written.length} pages, before they are opened`);

const opened = await openPages(
  written.map(({ data }) => ({ route: data.path, file: fileOf(data.path) })),
  scripts.all,
);
problems.push(...opened.notes);
for (const { data } of written)
  if (!opened.written.has(fileOf(data.path))) problems.push(`${data.path} was not written with its content`);
say(`${written.length} pages as they show, ${opened.known} of them known from before`);

if (cards) {
  const htmlOf = (path: string): string => readFileSync(`${DIST}/${fileOf(path)}`, 'utf8');
  const wanted = written.map(({ data }) => ({ path: data.path, html: htmlOf(data.path) }));
  if (inRange(PLAYGROUND_EXAMPLE)) wanted.push({ path: '/playground', html: htmlOf(PLAYGROUND_EXAMPLE) });
  const pictures = await makeImages(wanted, cards);
  problems.push(...pictures.problems);
  say(`${wanted.length} preview images, ${pictures.made} of them new`);
}

/** What the site's pages need once Thane has written them */
const finished = (html: string): string =>
  html
    .replace('<meta name="building">', '')
    // What an example showed when the page was written, in a shadow root as it will have
    .replace(
      /<div class="example-host"><\/div><template data-first-state="">([\s\S]*?)<\/template>/g,
      (_all, inside: string) =>
        `<div class="example-host"><template shadowrootmode="open"><link rel="stylesheet" href="/example.css">${inside}</template></div>`,
    )
    .replace(/ data-started=""/g, '');
for (const { data } of written) {
  const file = `${DIST}/${fileOf(data.path)}`;
  const html = finished(readFileSync(file, 'utf8'));
  // `/docs/guide/signals` is `docs/guide/signals.html`: a host serves it at the address without a slash or a redirect
  const flat = data.path === '/' ? file : `${DIST}${data.path}.html`;
  writeFileSync(flat, html);
  if (flat !== file) rmSync(file);
}
for (const name of ['playground', 'search', 'embed']) {
  const file = `${DIST}/${name}/index.html`;
  if (existsSync(file)) renameSync(file, `${DIST}/${name}.html`);
}
const picture = cards?.get('/playground');
if (picture && existsSync(`${DIST}${picture.path}`)) {
  const file = `${DIST}/playground.html`;
  // It names no `og:url`: an app that goes to that address would lose the example that is in the link
  const html = readFileSync(file, 'utf8')
    .replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">')
    .replace('</head>', () => `${imageTags(picture).join('')}</head>`);
  writeFileSync(file, html);
}
// The host answers an address that nothing has with this page and the status 404: the app shows what is near
writeFileSync(
  `${DIST}/404.html`,
  plain.replace('</head>', '<title>Page not found | Thane</title><meta name="robots" content="noindex"></head>'),
);
rmSync(`${DIST}/200.html`);
// Folders that held one page
for (const { data } of written)
  for (let folder = `${DIST}${data.path}`; folder.length > DIST.length; folder = dirname(folder)) {
    try {
      const { readdirSync, rmdirSync } = await import('node:fs');
      if (readdirSync(folder).length > 0) break;
      rmdirSync(folder);
    } catch {
      break;
    }
  }
write(`${DIST}/_headers`, headersFile(DIST));
write(`${DIST}/_redirects`, redirectsFile(loaded.pages.values()));
say('Finished pages');
stopAtProblems();

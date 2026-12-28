/**
 * Checks the site's content without a build: every example, every page, its prose and its links.
 *
 *   bun run check                          everything
 *   bun run check content/pages/docs/guide       the pages under a path, and the examples they show
 *   bun run check content/examples/snippets/foo    an example
 *   bun run check --errors-only …          without the pages that are generated
 */
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { APP_PAGES, loadSite, proseOf } from './lib/site.js';
import { sourceLines } from './lib/api.js';
import { SITE, THANE, inTurns, readJson, thanePackage } from './lib/paths.js';
import { checkProse } from './lib/prose.js';
import { exampleIds } from './lib/examples.js';

if (process.argv.slice(2).some((one) => /^(content\/)?tutorial\b/.test(one.replaceAll('\\', '/')))) {
  const only = process.argv
    .slice(2)
    .map((one) => one.replaceAll('\\', '/').replace(/^(?=tutorial)/, 'content/'))
    .find((one) => one.startsWith('content/tutorial'))!
    .replace(/\/$/, '');
  const { checkTutorial, loadTutorial } = await import('./lib/tutorial.js');
  const chapters = loadTutorial();
  const found = await checkTutorial(chapters, only);
  for (const step of chapters.flatMap((chapter) => chapter.steps).filter((one) => one.file.startsWith(only))) {
    const lines = [step.description, step.learned, step.body].join('\n\n');
    for (const one of checkProse(lines, step.file, { own: true })) found.push(`${one.file}: ${one.text}`);
  }
  for (const one of found) console.error(`✗ ${one}`);
  console.log(found.length === 0 ? '✓ the tutorial: no problems' : `${found.length} problems`);
  process.exit(found.length === 0 ? 0 : 1);
}

const args = process.argv
  .slice(2)
  .filter((one) => !one.startsWith('--'))
  .map((one) => one.replaceAll('\\', '/').replace(/\/$/, ''));
const everything = args.length === 0;

const chosenExamples = args
  .filter((one) => one.startsWith('content/examples/snippets/'))
  .map((one) => one.split('/')[3]!);
let examples: Set<string> | undefined;
if (!everything) {
  // The examples that the chosen pages show, and those that were named
  examples = new Set(chosenExamples);
  const { writtenPages } = await import('./lib/content.js');
  for (const page of writtenPages()) {
    if (!args.some((one) => page.file === one || page.file.startsWith(`${one}/`))) continue;
    for (const [, , id = ''] of page.body.matchAll(/^::(live|error|change|compare|static|compiled) (\S+)/gm))
      examples.add(id);
  }
  for (const one of args)
    if (/^\/?errors\//.test(one))
      for (const id of exampleIds()) if (id.startsWith(one.split('/').at(-1)!)) examples.add(id);
}

const site = await loadSite(examples ? { examples } : {});
const problems: string[] = everything
  ? [...site.problems]
  : site.problems.filter(
      (one) =>
        [...(examples ?? [])].some((id) => one.includes(`content/examples/snippets/${id}`)) ||
        args.some((arg) => one.startsWith(arg)),
    );
const chosen = [...site.pages.values()].filter(
  (page) =>
    everything ||
    args.some(
      (one) =>
        page.file === one ||
        page.file.startsWith(`${one}/`) ||
        page.path === one ||
        page.path === `/${one}` ||
        (one.startsWith('content/examples/snippets/') && `content${page.path}` === one),
    ),
);
if (chosen.length === 0) problems.push(`Nothing to check: no page or example is under ${args.join(', ')}`);

const anchors = new Map<string, Set<string>>();
const links: { from: string; path: string; href: string }[] = [];
await inTurns(chosen, 8, async (page) => {
  try {
    const { rendered } = await site.build(page);
    anchors.set(page.path, rendered.anchors);
    for (const href of rendered.links) links.push({ from: page.file, path: page.path, href });
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
  for (const { file, line, text } of proseOf(page)) problems.push(`${file}:${line}: ${text}`);
  const { title, description } = page.front;
  if (title.length > 52)
    problems.push(`${page.file}: the title has ${title.length} characters: 52 at most, as "| Thane" is added to it`);
  if (description.length > 155)
    problems.push(`${page.file}: the description has ${description.length} characters: 155 at most`);
  if (!page.generated && !/[.?!]$/.test(description))
    problems.push(`${page.file}: the description is a sentence, and ends with a full stop`);
});

const outside = /^(https?:|mailto:|#$)/;
const files = new Set([
  '/llms.txt',
  '/llms-small.txt',
  '/llms-medium.txt',
  '/llms-full.txt',
  '/AGENTS.md',
  '/api.json',
  '/errors.json',
  '/examples.json',
  '/rss.xml',
  '/sitemap.xml',
]);
for (const { from, path, href } of links) {
  if (outside.test(href) || files.has(href) || /^\/(data|_x|x|apps)\//.test(href)) continue;
  const [to = '', anchor = ''] = href.split('#');
  const target = to === '' ? path : to.split('?')[0]!;
  if (!site.pages.has(target)) {
    if (!APP_PAGES.includes(target) && !target.startsWith('/learn/') && !existsSync(`${SITE}/src/static${target}`))
      problems.push(`${from}: the link ${href} leads to no page`);
    continue;
  }
  if (anchor && !anchors.has(target)) {
    try {
      anchors.set(target, (await site.build(site.pages.get(target)!)).rendered.anchors);
    } catch {
      // The page's own problem is reported when the page is checked
      continue;
    }
  }
  if (anchor && !anchors.get(target)!.has(anchor.split(':')[0]!))
    problems.push(`${from}: ${target} has no part #${anchor}`);
}

if (everything) {
  // The coverage rule: what Thane exports has a page, and an example that runs uses it
  if (sourceLines.version !== thanePackage.version)
    problems.push(
      `content/thane/ is of Thane ${sourceLines.version}, and ${thanePackage.version} is installed: bun run refresh:thane`,
    );
  // What a page shows of the version is the installed one's: the output of the command, and a package.json
  const printed = /thane v([\d.]+) \(for Bun|Thane ([\d.]+) builds with Bun|"thane": "([\d.]+)"/g;
  for (const { file, body, generated } of site.pages.values()) {
    if (generated) continue;
    for (const [text, ...versions] of body.matchAll(printed))
      if (!versions.includes(thanePackage.version))
        problems.push(`${file}: "${text}", and Thane ${thanePackage.version} is installed`);
  }
  // The hash that a security policy allows the script of a prerendered page by is that of the installed Thane's script
  const { PAGE_SCRIPT } = (await import(pathToFileURL(`${THANE}/dist/compiler/cli/prerender/page.js`).href)) as {
    PAGE_SCRIPT: string;
  };
  const hash = `sha256-${new Bun.CryptoHasher('sha256').update(PAGE_SCRIPT).digest('base64')}`;
  for (const path of ['/docs/guide/prerendering', '/docs/recipes/content-security-policy']) {
    const { file = path, body = '' } = site.pages.get(path) ?? {};
    const hashes = body.match(/sha256-[\w+/=]+/g) ?? [];
    if (hashes.length === 0) problems.push(`${file}: the hash of the script of a prerendered page is missing: ${hash}`);
    for (const one of hashes)
      if (one !== hash) problems.push(`${file}: "${one}" is not the hash of a prerendered page's script: ${hash}`);
  }
  const running = [...site.examples.values()]
    .filter(({ meta }) => meta.kind !== 'static')
    .map((example) => Object.values(example.sides.at(-1)!.files).join('\n'));
  for (const { name, path } of site.api) {
    if (!site.pages.has(path)) problems.push(`Thane exports ${name}, and there is no page ${path}`);
    const used = new RegExp(`(?<![\\w$])${name}(?![\\w$])`);
    if (!running.some((code) => used.test(code)))
      problems.push(`Thane exports ${name}, and no example that runs uses it`);
  }
  for (const { name, page } of readJson<{ name: string; page: string }[]>(`${SITE}/project/capabilities.json`)) {
    if (!site.pages.has(page.split('#')[0]!)) problems.push(`project/capabilities.json: "${name}" has no page ${page}`);
  }
}

for (const one of [...new Set(problems)]) console.error(`✗ ${one}`);
console.log(
  problems.length === 0
    ? `✓ ${chosen.length} pages, ${site.examples.size} examples: no problems`
    : `${new Set(problems).size} problems in ${chosen.length} pages`,
);
process.exit(problems.length === 0 ? 0 : 1);

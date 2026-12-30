/**
 * Checks what is written for the site, without a build. `thane check` runs before it, and finds an example that does not
 * compile, a link that leads nowhere and a component that is not there. This finds what only the site asks for: its
 * prose, titles that fit into a search result, a page and an example for everything that Thane exports, and figures of
 * the installed version.
 *
 *   bun run check                        everything
 *   bun run check content/docs/guide     the problems of the files under a path
 */
import { pathToFileURL } from 'node:url';
import { sourceLines } from '../src/build/api.js';
import type { Page } from '../src/build/content.js';
import { SITE, THANE, read, readJson, thanePackage } from '../src/build/paths.js';
import { checkProse } from '../src/build/prose.js';
import { loadSite } from '../src/build/site.js';
import { checkTutorial } from '../src/build/tutorial.js';

const site = await loadSite();
const pages = [...site.pages.values()];
const problems = [...site.problems, ...(await checkTutorial(site.tutorial))];

/** What a page says that its author wrote. A text that comes from Thane's docs keeps its wording */
const proseOf = ({ front, body, file, generated }: Page): ReturnType<typeof checkProse> => {
  if (generated) return checkProse(body, file, { own: false });
  const own = { own: true };
  const lists = [...(front.do ?? []), ...(front.dont ?? []), ...Object.values(front.comingFrom ?? {})];
  const before = read(`${SITE}/${file}`).slice(0, -body.length || undefined);
  return [
    ...checkProse(front.description, file, own),
    ...checkProse(lists.join('\n\n'), file, own),
    ...checkProse(body, file, { ...own, firstLine: before.split('\n').length }),
  ];
};
for (const page of pages) {
  const { file, front, generated } = page;
  for (const { line, text } of proseOf(page)) problems.push(`${file}:${line}: ${text}`);
  if (front.title.length > 52)
    problems.push(`${file}: the title has ${front.title.length} characters: 52 at most, as "| Thane" is added to it`);
  if (front.description.length > 155)
    problems.push(`${file}: the description has ${front.description.length} characters: 155 at most`);
  if (!generated && !/[.?!]$/.test(front.description))
    problems.push(`${file}: the description is a sentence, and ends with a full stop`);
}
for (const { file, description, learned, body } of site.tutorial.flatMap(({ steps }) => steps))
  for (const { text } of checkProse([description, learned, body].join('\n\n'), file, { own: true }))
    problems.push(`${file}: ${text}`);

/** What runs where the app is built, and not in it: the examples of these are read */
const AT_THE_BUILD = ['thane/build', 'thane/check'];
// What Thane exports has a page, and an example that runs uses it
const running = [...site.examples.values()]
  .filter(({ meta }) => meta.kind !== 'static')
  .map((example) => Object.values(example.sides.at(-1)!.files).join('\n'));
for (const { name, path, module, kind } of site.api) {
  if (!site.pages.has(path.split('#')[0]!)) problems.push(`Thane exports ${name}, and there is no page ${path}`);
  const used = new RegExp(`(?<![\\w$])${name}(?![\\w$])`);
  // A type that is described with its function is used by no name
  if (AT_THE_BUILD.includes(module) || (path.includes('#') && kind === 'type')) continue;
  if (!running.some((code) => used.test(code)))
    problems.push(`Thane exports ${name}, and no example that runs uses it`);
}
for (const { name, page } of readJson<{ name: string; page: string }[]>(`${SITE}/project/capabilities.json`))
  if (!site.pages.has(page.split('#')[0]!)) problems.push(`project/capabilities.json: "${name}" has no page ${page}`);

// What a page shows of the version is the installed one's: the output of the command, and a package.json
if (sourceLines.version !== thanePackage.version)
  problems.push(
    `data/thane/ is of Thane ${sourceLines.version}, and ${thanePackage.version} is installed: bun run refresh:thane`,
  );
const printed = /thane v([\d.]+) \(for Bun|Thane ([\d.]+) builds with Bun|"thane": "([\d.]+)"/g;
for (const { file, body, generated } of pages)
  for (const [text, ...versions] of generated ? [] : body.matchAll(printed))
    if (!versions.includes(thanePackage.version))
      problems.push(`${file}: "${text}", and Thane ${thanePackage.version} is installed`);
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

const chosen = process.argv.slice(2).map((one) => one.replaceAll('\\', '/').replace(/^\.\/|\/$/g, ''));
const shown = [...new Set(problems)].filter((one) => chosen.length === 0 || chosen.some((path) => one.includes(path)));
for (const one of shown) console.error(`✗ ${one}`);
console.log(
  shown.length === 0
    ? `✓ ${pages.length} pages, ${site.examples.size} examples: no problems`
    : `${shown.length} problems`,
);
process.exit(shown.length === 0 ? 0 : 1);

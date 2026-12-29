/**
 * What has to be true of the built site before it goes out, read from the files in `dist/`:   bun run gates
 *
 * Every page has its head tags, one `h1`, its image, its Markdown and its text without a script; every link and anchor
 * leads somewhere; the sizes keep to `project/budgets.json`; every file is one the host takes; and nothing of the
 * machine it was built on is in any of them. `--report` prints the heaviest pages as well.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { DIST, SITE, readJson } from './lib/paths.js';
import { readScripts } from './lib/output/scripts.js';
import { site } from '../site.config.js';

interface Budget {
  script: number;
  css: number;
  html: number;
}
interface Budgets {
  pages: { docs: Budget; home: Budget; playground: Budget };
  island: number;
  /** What the playground loads to build and to check types */
  compiler: number;
  fonts: number;
  image: number;
  playgroundParts: Record<string, number>;
}

const budgets = readJson<Budgets>(`${SITE}/project/budgets.json`);
const problems: string[] = [];
const files = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
  .map((name) => name.replaceAll('\\', '/'))
  .filter((name) => statSync(`${DIST}/${name}`).isFile());
const there = new Set(files);
const gzip = (text: string | Uint8Array): number => Bun.gzipSync(text as Uint8Array<ArrayBuffer>, { level: 9 }).length;
const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(1)} KB`;
const attribute = (tag: string, name: string): string | undefined =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]?.replaceAll('&amp;', '&');

/** The pages of the site: not the examples in a frame, and not the parts that the app loads */
const pages = files.filter(
  (name) =>
    name.endsWith('.html') && !/^(x|apps|_content)\//.test(name) && name !== '404.html' && name !== 'preview.html',
);
const addressOf = (file: string): string => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`);
/** The parts of the site that are apps, with a head of their own and no Markdown */
const APPS = new Set(['/playground', '/search', '/embed']);

interface PageFacts {
  ids: Set<string>;
  links: string[];
}
const facts = new Map<string, PageFacts>();
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const scripts = readScripts();
const sizes: { path: string; script: number; css: number; html: number }[] = [];

for (const file of pages) {
  const path = addressOf(file);
  const html = readFileSync(`${DIST}/${file}`, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  // The code of an example is text, and its tags are written as `&lt;`: what is left here are the page's own
  const body = html.slice(html.indexOf('<body'));
  const say = (text: string): void => void problems.push(`${path}: ${text}`);
  const meta = (key: string): string | undefined => {
    const tag = new RegExp(`<meta [^>]*(?:name|property)="${key}"[^>]*>`).exec(head)?.[0];
    return tag ? attribute(tag, 'content') : undefined;
  };

  const title = /<title[^>]*>([^<]*)<\/title>/.exec(head)?.[1];
  const description = meta('description');
  if (!title) say('no title');
  if (!description && path !== '/embed') say('no description');
  for (const [what, value, seen] of [
    ['title', title, titles],
    ['description', description, descriptions],
  ] as const) {
    if (!value) continue;
    if (seen.has(value)) say(`has the ${what} of ${seen.get(value)}`);
    seen.set(value, path);
  }

  if (!APPS.has(path) || path === '/playground') {
    const image = meta('og:image');
    if (!image) say('no image for link previews');
    else if (!there.has(new URL(image).pathname.slice(1))) say(`its preview image is not there: ${image}`);
    if (meta('og:image:width') !== '1200' || meta('og:image:height') !== '630') say('no size of its preview image');
    // WhatsApp reads no further
    if (Buffer.byteLength(head) > 300_000) say('its head is over 300 KB, which is too long for a link preview');
  }
  if (!APPS.has(path)) {
    const canonical = /<link [^>]*rel="canonical"[^>]*>/.exec(head)?.[0];
    if (!canonical || attribute(canonical, 'href') !== `${site.url}${path}`)
      say('its canonical address is not its own');
    for (const [, text = ''] of head.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      try {
        const data = JSON.parse(text) as { '@context'?: string };
        if (data['@context'] !== 'https://schema.org') say('structured data without its context');
      } catch {
        say('structured data that is no JSON');
      }
    }
    if (!head.includes('application/ld+json')) say('no structured data');
    const twin = path === '/' ? 'index.md' : `${path.slice(1)}.md`;
    if (!there.has(twin)) say(`no Markdown at /${twin}`);
    // Its text is in the file, for a reader without scripts
    const words = body
      .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .split(/\s+/)
      .filter(Boolean).length;
    if (words < 60) say(`${words} words without a script`);
    const headings = [...body.replace(/<template[\s\S]*?<\/template>/g, '').matchAll(/<h([1-6])\b/g)].map((one) =>
      Number(one[1]),
    );
    if (headings.filter((level) => level === 1).length !== 1) say('not one h1');
    headings.forEach((level, at) => {
      if (at > 0 && level > headings[at - 1]! + 1) say(`an h${level} under an h${headings[at - 1]}`);
    });
  }
  if (html.includes('name="building"')) say('the mark of the build is still in it');

  for (const [tag] of html.matchAll(/<img\b[^>]*>/g))
    if (attribute(tag, 'alt') === undefined || !attribute(tag, 'width') || !attribute(tag, 'height'))
      say(`an image without its alt, width or height: ${tag.slice(0, 120)}`);
  for (const [tag] of html.matchAll(/<(?:script|img|iframe|link|source)\b[^>]*>/g)) {
    const from =
      attribute(tag, 'src') ?? (/rel="(?:canonical|alternate|prev|next)"/.test(tag) ? '' : attribute(tag, 'href'));
    if (from && /^(?:https?:)?\/\//.test(from)) say(`loads something of another site: ${from}`);
    if (
      from?.startsWith('/') &&
      tag.startsWith('<') &&
      !/^<iframe/.test(tag) &&
      !there.has(from.slice(1).split('?')[0]!)
    )
      say(`loads ${from}, which is not there`);
  }

  // The examples' own links are inside a template, and lead nowhere on the site
  const own = body.replace(/<template\b[\s\S]*?<\/template>/g, '');
  facts.set(path, {
    ids: new Set([...own.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!)),
    links: [...own.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attribute(tag, 'href')).filter((one) => one !== undefined),
  });

  // The stylesheet is in the page, and has a budget of its own
  const unstyled = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]!).join('\n');
  sizes.push({ path, script: scripts.weigh(scripts.startOf(html)), css: gzip(styles), html: gzip(unstyled) });
}

const redirects = readFileSync(`${DIST}/_redirects`, 'utf8').split('\n').filter(Boolean);
const moved = new Map(redirects.map((line) => line.split(' ') as [string, string]));
for (const [from, to] of moved) {
  if (!facts.has(to.split('#')[0]!) && !there.has(to.slice(1)))
    problems.push(`_redirects: ${from} leads to ${to}, which is not there`);
  if (facts.has(from)) problems.push(`_redirects: ${from} is a page`);
}
for (const [path, { links }] of facts) {
  for (const href of new Set(links)) {
    if (/^(https?:|mailto:|data:)/.test(href)) {
      if (href.startsWith('http:')) problems.push(`${path}: a link without https: ${href}`);
      continue;
    }
    const url = new URL(href, `https://site.invalid${path}`);
    const target = url.pathname.replace(/(?<=.)\/$/, '');
    const page = facts.get(target);
    if (!page) {
      if (there.has(target.slice(1)) || moved.has(target) || there.has(`${target.slice(1)}/index.html`)) continue;
      problems.push(`${path}: a link to ${href}, which is not there`);
    } else if (url.hash && !APPS.has(target) && !page.ids.has(decodeURIComponent(url.hash.slice(1))))
      problems.push(`${path}: a link to ${href}, and ${target} has no such heading`);
  }
}

const over = (what: string, bytes: number, limit: number): void => {
  if (bytes > limit * 1000) problems.push(`${what} has ${kilobytes(bytes)}, and ${limit} KB is the budget`);
};
for (const { path, script, css, html } of sizes) {
  const kind = path === '/' ? 'home' : path === '/playground' || path.startsWith('/learn/') ? 'playground' : 'docs';
  const budget = budgets.pages[kind];
  over(`${path}: its script`, script, budget.script);
  over(`${path}: its CSS`, css, budget.css);
  // A step of the tutorial is a page of text in the playground's frame
  over(`${path}: its HTML`, html, path.startsWith('/learn/') ? budgets.pages.docs.html : budget.html);
}
const first = new Set(scripts.startOf(readFileSync(`${DIST}/index.html`, 'utf8')));
const shared = scripts.weigh(first);
/** The script of a component that is loaded when it is needed: it has the name of the component's file */
const nameOf = (script: string): string => script.replace(/-\w+\.js$/, '');
const components = new Set(
  [...new Bun.Glob('src/app/**/components/*.ts').scanSync(SITE)].map((file) => file.replace(/^.*[\\/]|\.ts$/g, '')),
);
const parts = files.filter((one) => /^[\w-]+\.js$/.test(one) && components.has(nameOf(one)));
for (const name of parts)
  over(
    `The part ${name}`,
    scripts.weigh([...first, name]) - shared,
    budgets.playgroundParts[nameOf(name)] ?? budgets.island,
  );
over(
  "The playground's compiler",
  files
    .filter((name) => /^playground\/[^/]+$/.test(name))
    .reduce((sum, name) => sum + gzip(readFileSync(`${DIST}/${name}`)), 0),
  budgets.compiler,
);
over(
  'The fonts together',
  files.filter((name) => name.endsWith('.woff2')).reduce((sum, name) => sum + statSync(`${DIST}/${name}`).size, 0),
  budgets.fonts,
);
for (const name of files.filter((one) => one.startsWith('og/')))
  over(`/${name}`, statSync(`${DIST}/${name}`).size, budgets.image);

// What the host takes: the limits of a free plan at Cloudflare
for (const name of files)
  if (statSync(`${DIST}/${name}`).size > 25 * 1024 * 1024) problems.push(`/${name} is larger than 25 MiB`);
if (files.length > 20_000) problems.push(`${files.length} files: the host takes 20,000`);
const headers = readFileSync(`${DIST}/_headers`, 'utf8').split('\n');
if (headers.filter((line) => line.startsWith('/')).length > 100) problems.push('_headers has more than 100 rules');
for (const line of headers) if (line.length > 2000) problems.push(`_headers: a line of ${line.length} characters`);
if (redirects.length > 2000) problems.push('_redirects has more than 2,000 lines');

// Nothing of the machine it was built on. A machine may have a list of words of its own that are not for the public, one
// to a line, which is in no repository
const PRIVATE = [
  /[A-Za-z]:[\\/]{1,4}(?:Projects|Users)\b/i,
  /\/home\/\w+\/|\/Users\/(?!you|me|ada)\w+\//,
  /\bfile:\/\/\/[A-Za-z]/,
];
const words = `${SITE}/project/private-words.txt`;
if (existsSync(words)) {
  const listed = readFileSync(words, 'utf8').split(/\r?\n/).filter(Boolean);
  if (listed.length > 0) PRIVATE.push(new RegExp(`\\b(?:${listed.join('|')})`, 'i'));
}
for (const name of files) {
  if (!/\.(html|js|css|md|json|txt|xml|webmanifest)$|^_/.test(name)) continue;
  const text = readFileSync(`${DIST}/${name}`, 'utf8');
  for (const pattern of PRIVATE) {
    const found = pattern.exec(text);
    if (found)
      problems.push(`/${name} holds ${JSON.stringify(text.slice(Math.max(0, found.index - 40), found.index + 60))}`);
  }
}

if (process.argv.includes('--report')) {
  for (const key of ['script', 'css', 'html'] as const) {
    const heaviest = [...sizes].sort((a, b) => b[key] - a[key]).slice(0, 5);
    console.log(`${key}: ${heaviest.map((one) => `${one.path} ${kilobytes(one[key])}`).join(', ')}`);
  }
  for (const name of parts) console.log(`${nameOf(name)}: ${kilobytes(scripts.weigh([...first, name]) - shared)}`);
}
for (const one of problems.slice(0, 80)) console.error(`✗ ${one}`);
if (problems.length > 80) console.error(`… and ${problems.length - 80} more`);
console.log(`${pages.length} pages, ${files.length} files, ${problems.length} problems`);
process.exit(problems.length > 0 ? 1 : 0);

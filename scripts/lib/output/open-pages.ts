/**
 * Opens each page in a browser and writes it with what the app showed, by Thane's own prerenderer. It opens four pages
 * at a time, so several of them run side by side. A page whose text, scripts and styles are those of an earlier build
 * is taken from there.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { chromium } from '@playwright/test';
import { CACHE, DIST, THANE, compilerHash, hash, isKept } from '../paths.js';

interface PageFile {
  route: string;
  file: string;
}
type Prerender = (options: {
  distDir: string;
  base: string;
  pages: PageFile[];
  ownFallback: boolean;
}) => Promise<{ written: string[]; notes: string[] }>;

const BROWSERS = Math.max(1, Math.min(6, Math.floor(cpus().length / 1.5)));

/**
 * What a page has while it is open here. The `<meta>` tells the app, and an `<iframe>` gets its address without loading
 * it: the page inside says nothing of this one, and the browser does not always tell when it has loaded.
 */
const HERE = `<meta name="building"><script>Object.defineProperty(HTMLIFrameElement.prototype, 'src', { set(address) { this.setAttribute('data-src', address); } });</script>`;
export const toOpen = (html: string): string =>
  html.replace('<head>', () => `<head>${HERE}`).replace(/(<iframe\b[^>]*?) src="/g, '$1 data-src="');
/** The page without that */
export const opened = (html: string): string =>
  html.replace(HERE, '').replace(/(<iframe\b[^>]*?) data-src="/g, '$1 src="');

/** Thane puts this before what the app shows. A page without it was read before the app had started */
const SHOWN = '<!--thane-prerender-->';

/**
 * Has Thane open pages in Playwright's browser without windows: Chrome makes a whole window for each page, which
 * is three times the work. Where it is not installed, Thane finds the Chrome of the machine.
 */
export const useSlimBrowser = async (): Promise<void> => {
  try {
    const browser = await chromium.launchServer();
    process.env['THANE_BROWSER'] ??= browser.process().spawnfile;
    await browser.close();
  } catch {
    // `bun run playwright install --only-shell chromium` installs it
  }
};

export const openPages = async (
  pages: PageFile[],
  scripts: string[],
): Promise<{ written: Set<string>; notes: string[]; known: number }> => {
  const { prerender } = (await import(`${THANE}/dist/compiler/cli/prerender/prerender.js`)) as { prerender: Prerender };
  const folder = `${CACHE}/pages`;
  mkdirSync(folder, { recursive: true });
  const around = hash(
    compilerHash,
    scripts.join(),
    HERE,
    ...['site.css', 'example.css', '_content/nav.json'].map((name) => readFileSync(`${DIST}/${name}`, 'utf8')),
  );
  const written = new Set<string>();
  const rest: (PageFile & { kept: string; html: string })[] = [];
  for (const page of pages) {
    const html = readFileSync(`${DIST}/${page.file}`, 'utf8');
    const kept = `${folder}/${hash(around, html)}.html`;
    if (isKept(kept)) {
      writeFileSync(`${DIST}/${page.file}`, readFileSync(kept));
      written.add(page.file);
    } else rest.push({ ...page, kept, html });
  }
  const known = written.size;
  if (rest.length === 0) return { written, notes: [], known };

  for (const { file, html } of rest) writeFileSync(`${DIST}/${file}`, toOpen(html));
  const open = (some: PageFile[]): ReturnType<Prerender> =>
    prerender({ distDir: DIST, base: '/', pages: some, ownFallback: true });
  // The pages with the most on them are not all in one browser's share
  const shares = Array.from({ length: BROWSERS }, (_, share) => rest.filter((_page, at) => at % BROWSERS === share));
  const results = await Promise.all(shares.filter((share) => share.length > 0).map(open));
  const about = (page: PageFile, notes: string[]): string[] =>
    notes.filter((note) => note.startsWith(`${page.route}: `));
  // A page can be late when all the browsers are busy: it is opened again, with only the other late ones beside it
  const isLate = (note: string): boolean => /still (?:loading|waiting)/.test(note);
  const showsApp = ({ file }: PageFile): boolean => readFileSync(`${DIST}/${file}`, 'utf8').includes(SHOWN);
  const late = rest.filter((page) => !showsApp(page) || results.some(({ notes }) => about(page, notes).some(isLate)));
  if (late.length > 0) {
    for (const { file, html } of late) writeFileSync(`${DIST}/${file}`, toOpen(html));
    for (const one of results) one.notes = one.notes.filter((note) => !isLate(note));
    results.push(await open(late));
  }

  const notes = results.flatMap((one) => one.notes);
  for (const page of late) if (!showsApp(page)) notes.push(`${page.route}: the app had not started when it was read`);
  const done = new Set(results.flatMap((one) => one.written));
  for (const page of rest) {
    const file = `${DIST}/${page.file}`;
    if (!done.has(page.file)) {
      writeFileSync(file, page.html);
      continue;
    }
    const html = opened(readFileSync(file, 'utf8'));
    writeFileSync(file, html);
    written.add(page.file);
    // A page with something to say about is opened again the next time, so that it says it again
    if (about(page, notes).length === 0) writeFileSync(page.kept, html);
  }
  return { written, notes, known };
};

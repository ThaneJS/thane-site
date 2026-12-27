/**
 * Opens each page in a browser and writes it with what the app showed, by Thane's own prerenderer. It opens four pages
 * at a time, so several of them run side by side. A page whose text, scripts and styles are those of an earlier build
 * is taken from there.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { CACHE, DIST, THANE, compilerHash, hash } from '../paths.js';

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

const BROWSERS = Math.max(1, Math.min(6, Math.floor(cpus().length / 2.5)));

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
    ...['site.css', 'example.css', '_content/nav.json'].map((name) => readFileSync(`${DIST}/${name}`, 'utf8')),
  );
  const keys = new Map(pages.map(({ file }) => [file, hash(around, readFileSync(`${DIST}/${file}`, 'utf8'))]));
  const written = new Set<string>();
  for (const { file } of pages) {
    const kept = `${folder}/${keys.get(file)!}.html`;
    if (!existsSync(kept)) continue;
    writeFileSync(`${DIST}/${file}`, readFileSync(kept));
    written.add(file);
  }
  const known = written.size;
  const rest = pages.filter(({ file }) => !written.has(file));

  // The pages with the most on them are not all in one browser's share
  const shares = Array.from({ length: BROWSERS }, (_, share) => rest.filter((_page, at) => at % BROWSERS === share));
  const results = await Promise.all(
    shares
      .filter((share) => share.length > 0)
      .map((share) => prerender({ distDir: DIST, base: '/', pages: share, ownFallback: true })),
  );
  // A frame's document can seem to load for ever when all the browsers are busy: such a page is opened again, by itself
  const isLate = (note: string): boolean => note.includes('still loading');
  const late = rest.filter(({ route }) =>
    results.some(({ notes }) => notes.some((note) => note.startsWith(`${route}: `) && isLate(note))),
  );
  if (late.length > 0) {
    for (const one of results) one.notes = one.notes.filter((note) => !isLate(note));
    results.push(await prerender({ distDir: DIST, base: '/', pages: late, ownFallback: true }));
  }
  const notes = results.flatMap((one) => one.notes);
  for (const file of results.flatMap((one) => one.written)) {
    written.add(file);
    const { route } = pages.find((one) => one.file === file)!;
    // A page with something to say about is opened again the next time, so that it says it again
    if (!notes.some((note) => note.startsWith(`${route}:`)))
      writeFileSync(`${folder}/${keys.get(file)!}.html`, readFileSync(`${DIST}/${file}`));
  }
  return { written, notes, known };
};

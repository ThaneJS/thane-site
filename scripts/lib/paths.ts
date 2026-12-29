import { existsSync, mkdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

/** The site's folder, with forward slashes */
export const SITE = resolve(import.meta.dir, '..', '..').replaceAll('\\', '/');
/** Thane, from npm: the version the site is built with and documents */
export const THANE = `${SITE}/node_modules/thane`;
/** What its package does not hold: `bun run refresh:thane` writes it */
export const THANE_TEXTS = `${SITE}/content/thane`;
export const THANE_CLI = `${THANE}/dist/compiler/cli/thane.js`;
/** Everything a build makes on its way, which `dist/` does not hold */
export const WORK = `${SITE}/.build`;
/** What a build keeps for the next one, by the hash of what it was made from */
export const CACHE = `${WORK}/cache`;
/** The folder that is copied to the root of the output. `bun run dev` has its own: a build beside it takes nothing away */
export const PUBLIC = `${WORK}/${/[\\/]dev\.ts$/.test(Bun.main) ? 'public' : 'dist-public'}`;
export const DIST = `${SITE}/dist`;

export const thanePackage: { name: string; version: string; description: string } = JSON.parse(
  readFileSync(`${THANE}/package.json`, 'utf8'),
);

export const read = (file: string): string => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
export const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;

const written = new Set<string>();

/** Writes a file, unless it holds this already: a watcher sees no change where there is none */
export const write = (file: string, content: string | Uint8Array): void => {
  written.add(resolve(file));
  const bytes = Buffer.from(content);
  if (statSync(file, { throwIfNoEntry: false })?.size === bytes.length && readFileSync(file).equals(bytes)) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
};

/**
 * Takes the files out of a folder that this run did not write: those of a page that is gone. It is done last, and the
 * folder is not emptied first, as `bun run dev` serves it meanwhile.
 */
export const removeOthers = (folder: string): void => {
  for (const file of new Bun.Glob('**/*').scanSync({ cwd: folder, absolute: true, dot: true }))
    if (!written.has(resolve(file))) rmSync(file);
};

export const hash = (...parts: (string | Uint8Array)[]): string => {
  const hasher = new Bun.CryptoHasher('sha256');
  for (const part of parts) hasher.update(part).update('\0');
  return hasher.digest('hex').slice(0, 16);
};

/** Whether an earlier build kept this file. Its date becomes today's: on GitHub, what goes unused is thrown away */
export const isKept = (file: string): boolean => {
  if (!existsSync(file)) return false;
  const now = new Date();
  utimesSync(file, now, now);
  return true;
};

/** What was made from `key` before, or what `make` makes now. The name says what it is, for whoever looks. */
export const cached = async <T>(name: string, key: string, make: () => Promise<T>): Promise<T> => {
  const file = join(CACHE, name, `${key}.json`);
  if (isKept(file)) return readJson<T>(file);
  const made = await make();
  write(file, JSON.stringify(made));
  return made;
};

/** The hash of the compiler that is documented: what it made is made again when it changes */
export const compilerHash: string = (() => {
  const parts: string[] = [];
  for (const file of new Bun.Glob('dist/**/*.js').scanSync(THANE)) parts.push(file);
  return hash(...parts.sort().map((file) => `${file}\n${readFileSync(`${THANE}/${file}`, 'utf8')}`));
})();

/** Runs `job` over `items`, some at a time, and gives the results in the items' order */
export const inTurns = async <T, R>(
  items: readonly T[],
  atOnce: number,
  job: (item: T, index: number) => Promise<R>,
): Promise<R[]> => {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const index = next++;
      results[index] = await job(items[index]!, index);
    }
  };
  await Promise.all(Array.from({ length: Math.min(atOnce, items.length) }, worker));
  return results;
};

export const kebab = (name: string): string =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

export const escapeHtml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

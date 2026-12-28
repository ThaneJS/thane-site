/** `node:fs` for a worker: files in memory, for Thane's compiler and for TypeScript */
import { dirname, resolve } from './path.js';

interface Entry {
  text: string;
  mtimeMs: number;
}

const files = new Map<string, Entry>();
let clock = 1;

const missing = (path: string): Error =>
  Object.assign(new Error(`ENOENT: no such file, open '${path}'`), { code: 'ENOENT' });
const isFolder = (path: string): boolean => {
  const prefix = path === '/' ? '/' : `${path}/`;
  for (const name of files.keys()) if (name.startsWith(prefix)) return true;
  return false;
};

export const existsSync = (path: string): boolean => files.has(resolve(path)) || isFolder(resolve(path));

export const readFileSync = (path: string): string => {
  const entry = files.get(resolve(path));
  if (!entry) throw missing(path);
  return entry.text;
};

export const writeFileSync = (path: string, text: string): void => {
  const name = resolve(path);
  if (files.get(name)?.text === text) return;
  files.set(name, { text, mtimeMs: clock++ });
};

export const rmSync = (path: string): void => {
  const name = resolve(path);
  for (const file of [...files.keys()]) {
    if (file === name || file.startsWith(`${name}/`)) files.delete(file);
  }
};

const stat = (path: string) => {
  const name = resolve(path);
  const entry = files.get(name);
  if (!entry && !isFolder(name)) throw missing(path);
  return {
    mtimeMs: entry?.mtimeMs ?? 0,
    size: entry?.text.length ?? 0,
    isFile: () => entry !== undefined,
    isDirectory: () => entry === undefined,
    isSymbolicLink: () => false,
  };
};

export const statSync = (path: string, options?: { throwIfNoEntry?: boolean }) =>
  options?.throwIfNoEntry === false && !existsSync(path) ? undefined : stat(path);
export const lstatSync = statSync;
export const realpathSync = (path: string): string => resolve(path);
export const mkdirSync = (): void => undefined;

export const readdirSync = (path: string, options?: { withFileTypes?: boolean }) => {
  const name = resolve(path);
  const prefix = name === '/' ? '/' : `${name}/`;
  const found = new Map<string, boolean>();
  for (const file of files.keys()) {
    if (!file.startsWith(prefix)) continue;
    const [first, ...rest] = file.slice(prefix.length).split('/');
    found.set(first!, found.get(first!) || rest.length > 0);
  }
  if (found.size === 0) throw missing(path);
  const names = [...found].sort(([a], [b]) => (a < b ? -1 : 1));
  if (!options?.withFileTypes) return names.map(([entry]) => entry);
  return names.map(([entry, folder]) => ({
    name: entry,
    parentPath: name,
    isFile: () => !folder,
    isDirectory: () => folder,
    isSymbolicLink: () => false,
  }));
};

export const watch = () => ({ close: () => undefined });

/** The text of a file, and undefined where there is none */
export const textOf = (path: string): string | undefined => files.get(resolve(path))?.text;

/** What a folder holds, and undefined where there is none */
export const entriesOf = (path: string): { files: string[]; directories: string[] } | undefined => {
  if (!isFolder(resolve(path))) return undefined;
  const entries = readdirSync(path, { withFileTypes: true }) as { name: string; isFile: () => boolean }[];
  const names = (isFile: boolean): string[] =>
    entries.filter((entry) => entry.isFile() === isFile).map(({ name }) => name);
  return { files: names(true), directories: names(false) };
};

/** Every file below a folder, by its path */
export const filesBelow = (folder: string): string[] =>
  [...files.keys()].filter((name) => name.startsWith(`${folder}/`));

export const readFile = async (path: string): Promise<string> => readFileSync(path);
export const writeFile = async (path: string, text: string): Promise<void> => writeFileSync(path, text);
export const readdir = async (path: string, options?: { withFileTypes?: boolean }) => readdirSync(path, options);
export const lstat = async (path: string) => stat(path);
export const realpath = async (path: string): Promise<string> => resolve(path);
export const rm = async (path: string): Promise<void> => rmSync(path);
export const mkdir = async (): Promise<void> => undefined;
export const access = async (path: string): Promise<void> => void stat(path);
export const copyFile = async (from: string, to: string): Promise<void> => writeFileSync(to, readFileSync(from));
const statLater = async (path: string) => stat(path);
export { statLater as stat, dirname as folderOf };

export const promises = { readFile, writeFile, readdir, stat: statLater, lstat, realpath, rm, mkdir, access, copyFile };

export default {
  promises,
  existsSync,
  readFileSync,
  writeFileSync,
  rmSync,
  statSync,
  lstatSync,
  realpathSync,
  mkdirSync,
  readdirSync,
  watch,
  readFile,
  writeFile,
  readdir,
  stat: statLater,
  lstat,
  realpath,
  rm,
  mkdir,
  access,
  copyFile,
};

/** The example apps: whole projects in `content/examples/apps/`, built by the CLI and served under `/apps/<id>/` */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { AT_THE_ROOT, buildProject, type Files } from './examples.js';
import { SITE, cached, compilerHash, hash, read, readJson } from './paths.js';

export interface CoverageLine {
  capability: string;
  file: string;
  line: number;
  exports?: string[];
}

export interface ExampleApp {
  id: string;
  title: string;
  text: string;
  /** The page that explains it */
  page: string;
  /** Its files as a reader gets them, by their path in the project */
  files: Files;
  /** Its pictures, by the same paths: they are no text to edit */
  pictures: Record<string, Uint8Array>;
  /** What the CLI made of it, to be served */
  site: Record<string, string>;
  gzip: number;
  lines: number;
  coverage: CoverageLine[];
}

const APPS = [
  {
    id: 'basic-store',
    title: 'The basic store',
    text: 'A small shop: products, a basket that survives a reload, and three routes. No more than an app needs.',
    page: '/examples/basic-store',
  },
  {
    id: 'advanced-store',
    title: 'The advanced store',
    text: 'The same shop with everything Thane can do: optimistic saves, guards, filters in the address, a list of 10,000 rows.',
    page: '/examples/advanced-store',
  },
];

/** What is part of the project: not what it was built into, and not the tests' output */
const LEFT_OUT = /(^|\/)(node_modules|dist|\.thane|test-results)\/|^(coverage\.json|bun\.lock)$/;

const PICTURE = /\.(png|jpe?g|webp|avif|gif|ico|woff2)$/;

export const appIds = (): string[] =>
  APPS.map(({ id }) => id).filter((id) => existsSync(`${SITE}/content/examples/apps/${id}/package.json`));

export const loadApp = async (id: string): Promise<ExampleApp> => {
  const about = APPS.find((one) => one.id === id);
  if (!about) throw new Error(`There is no example app ${id}`);
  const folder = `${SITE}/content/examples/apps/${id}`;
  const files: Files = {};
  const pictures: Record<string, Uint8Array> = {};
  for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' }).sort()) {
    const path = name.replaceAll('\\', '/');
    if (LEFT_OUT.test(`${path}`) || LEFT_OUT.test(`${path}/`) || !/\.\w+$/.test(path)) continue;
    if (PICTURE.test(path)) pictures[path] = readFileSync(`${folder}/${path}`);
    else files[path] = read(`${folder}/${path}`);
  }
  const { site, gzip } = await cached(`app-${id}`, hash(compilerHash, JSON.stringify(files), AT_THE_ROOT, 'v1'), () =>
    buildProject(`app-${id}`, files, `/apps/${id}/`),
  );
  const sources = Object.entries(files).filter(([name]) => name.startsWith('src/') && /\.(ts|css)$/.test(name));
  return {
    ...about,
    files,
    pictures,
    site,
    gzip,
    lines: sources.reduce((sum, [, text]) => sum + text.replace(/\n+$/, '').split('\n').length, 0),
    coverage: existsSync(`${folder}/coverage.json`) ? readJson<CoverageLine[]>(`${folder}/coverage.json`) : [],
  };
};

export const picture = (id: string): string | undefined =>
  existsSync(`${SITE}/src/static/images/${id}.webp`)
    ? `/images/${id}.webp?${hash(readFileSync(`${SITE}/src/static/images/${id}.webp`)).slice(0, 8)}`
    : undefined;

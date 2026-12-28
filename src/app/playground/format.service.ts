/** Prettier, with the project's own settings when it has some. Its parts are loaded when a file first needs them */
import type { Options, Plugin } from 'prettier';
import type { Files } from './project.service.js';

const PARTS = {
  babel: () => import('prettier/plugins/babel'),
  estree: () => import('prettier/plugins/estree'),
  html: () => import('prettier/plugins/html'),
  markdown: () => import('prettier/plugins/markdown'),
  postcss: () => import('prettier/plugins/postcss'),
  typescript: () => import('prettier/plugins/typescript'),
};
type Part = keyof typeof PARTS;

/** For each ending its parser, and the parts for that and for what may stand in such a file: a component has HTML and CSS */
const KINDS: Record<string, { parser: string; parts: Part[] }> = {
  ts: { parser: 'typescript', parts: ['typescript', 'estree', 'html', 'postcss'] },
  css: { parser: 'css', parts: ['postcss'] },
  json: { parser: 'json', parts: ['babel', 'estree'] },
  html: { parser: 'html', parts: ['html', 'postcss', 'babel', 'estree'] },
  md: { parser: 'markdown', parts: ['markdown', 'typescript', 'babel', 'estree', 'html', 'postcss'] },
};
const kindOf = (file: string) => KINDS[file.split('.').at(-1)!];

const settingsOf = (files: Files): Options => {
  const text = files['.prettierrc'] ?? files['.prettierrc.json'];
  if (text) return JSON.parse(text) as Options;
  const own = files['package.json'] && (JSON.parse(files['package.json']) as { prettier?: Options }).prettier;
  // What Thane's own code and the docs are written with
  return own || { singleQuote: true, printWidth: 100, trailingComma: 'all' };
};

export const canFormat = (file: string): boolean => kindOf(file) !== undefined;

export const formatFile = async (file: string, files: Files): Promise<string> => {
  const { parser, parts } = kindOf(file)!;
  const [{ format }, ...plugins] = await Promise.all([
    import('prettier/standalone'),
    ...parts.map((part): Promise<unknown> => PARTS[part]()),
  ] as const);
  return format(files[file] ?? '', { ...settingsOf(files), parser, plugins: plugins as Plugin[] });
};

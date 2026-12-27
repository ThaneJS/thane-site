/** Prettier, with the project's own settings when it has some. It is loaded when a file is formatted for the first time */
import type { Options, Plugin } from 'prettier';
import type { Files } from './project.service.js';

const PARSERS: Record<string, string> = { ts: 'typescript', css: 'css', json: 'json', html: 'html', md: 'markdown' };

const settingsOf = (files: Files): Options => {
  const text = files['.prettierrc'] ?? files['.prettierrc.json'];
  if (text) return JSON.parse(text) as Options;
  const own = files['package.json'] && (JSON.parse(files['package.json']) as { prettier?: Options }).prettier;
  // What Thane's own code and the docs are written with
  return own || { singleQuote: true, printWidth: 100, trailingComma: 'all' };
};

export const canFormat = (file: string): boolean => (file.split('.').at(-1) ?? '') in PARSERS;

export const formatFile = async (file: string, files: Files): Promise<string> => {
  const [{ format }, ...plugins] = await Promise.all([
    import('prettier/standalone'),
    import('prettier/plugins/estree'),
    import('prettier/plugins/typescript'),
    import('prettier/plugins/html'),
    import('prettier/plugins/postcss'),
    import('prettier/plugins/babel'),
    import('prettier/plugins/markdown'),
  ]);
  return format(files[file] ?? '', {
    ...settingsOf(files),
    parser: PARSERS[file.split('.').at(-1)!]!,
    plugins: plugins as unknown as Plugin[],
  });
};

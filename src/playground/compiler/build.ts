/**
 * Bundles the playground's compiler: Thane's own, from `node_modules/thane/dist/compiler`, with Node's modules and
 * its TypeScript module replaced by what a worker has. The compiler's source is not copied or changed on disk.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { BunPlugin } from 'bun';

const here = import.meta.dir;
const site = resolve(here, '..', '..', '..');
const thane = join(site, 'node_modules', 'thane');
const compiler = join(thane, 'dist', 'compiler');

const SHIMS: Record<string, string> = {
  'node:fs': 'fs',
  'node:fs/promises': 'fs',
  'node:path': 'path',
  'node:url': 'node',
  'node:module': 'node',
};

/** Replaces `from` once, and says so when the compiler's text has moved on */
const replaceOnce = (text: string, from: string | RegExp, to: string, what: string): string => {
  const next = text.replace(from, () => to);
  if (next === text)
    throw new Error(
      `Thane's typescript.js has changed: ${what} was not found. Look at src/playground/compiler/build.ts.`,
    );
  return next;
};

export const compilerPlugin: BunPlugin = {
  name: 'thane-in-a-worker',
  setup(build) {
    build.onResolve({ filter: /^node:/ }, ({ path }) => {
      const shim = SHIMS[path];
      if (!shim) throw new Error(`The compiler imports ${path}, which has no shim`);
      return { path: join(here, 'shims', `${shim}.ts`) };
    });
    build.onResolve({ filter: /^thane-compiler\// }, ({ path }) => ({ path: join(compiler, path.slice(15)) }));
    build.onResolve({ filter: /^typescript(\/|$)/ }, ({ path }) => ({
      path: Bun.resolveSync(path, site),
    }));
    build.onLoad({ filter: /[\\/]dist[\\/]compiler[\\/]typescript\.js$/ }, ({ path }) => {
      let text = readFileSync(path, 'utf8');
      text = replaceOnce(
        text,
        /import \{ openTransport \} from '[^']*';/,
        `import { startTypeScript, changedFiles } from ${JSON.stringify(join(here, 'typescript-host.ts'))};`,
        'the transport',
      );
      text = replaceOnce(text, /const start = \(\) =>[\s\S]*?;\n/, 'const start = startTypeScript;\n', '`start`');
      text = replaceOnce(
        text,
        'fileNotifications: { invalidateAll: true }',
        'fileNotifications: changedFiles()',
        'the snapshot',
      );
      // The program before is let go when the next one has been made from it
      text = replaceOnce(
        text,
        'end: () => snapshot.dispose()',
        'end: () => { held?.dispose(); held = snapshot; }',
        '`end`',
      );
      text += `\nlet held;\nexport const transpile = (fileName, text) => ask((api) => api.transpileModule(text, { fileName, compilerOptions: { target: 99, module: 99, verbatimModuleSyntax: true } }).outputText);\nexport const askTypeScript = ask;\n`;
      return { contents: text, loader: 'js' };
    });
  },
};

/** The type declarations of the package, which the worker's file system starts with */
export const packageFiles = (): Record<string, string> => {
  const files: Record<string, string> = {};
  const add = (path: string): void => {
    files[`/app/node_modules/thane/${path}`] = readFileSync(join(thane, path), 'utf8').replace(
      /^\/\/# sourceMappingURL.*$/m,
      '',
    );
  };
  for (const path of ['client.d.ts', 'tsconfig.base.json']) add(path);
  for (const folder of ['dist/runtime', 'dist/contracts']) {
    for (const name of readdirSync(join(thane, folder))) if (name.endsWith('.d.ts')) add(`${folder}/${name}`);
  }
  const { name, version, exports } = JSON.parse(readFileSync(join(thane, 'package.json'), 'utf8'));
  files['/app/node_modules/thane/package.json'] = JSON.stringify({ name, version, type: 'module', exports });
  return files;
};

/** The runtime as modules of a development build, by the names an import map gives them */
export const runtimeModules = async (): Promise<Record<string, string>> => {
  const runtime = join(thane, 'dist', 'runtime');
  const result = await Bun.build({
    entrypoints: ['index.js', 'internal.js', 'router-exports.js', 'hot-exports.js'].map((name) => join(runtime, name)),
    target: 'browser',
    splitting: true,
    minify: { whitespace: true, syntax: true },
    naming: { entry: '[name].[ext]', chunk: 'chunk-[hash].[ext]' },
    define: {
      __THANE_DEV__: 'true',
      __THANE_PRERENDER__: 'false',
      ...Object.fromEntries(
        [
          'HEAD',
          'GUARDS',
          'LINKS',
          'SEARCH',
          'TRANSITIONS',
          'LOADING',
          'LOADING_BAR',
          'ROW_INDEX',
          'KEY_FUNCTIONS',
        ].map((name) => [`__THANE_${name}__`, 'true']),
      ),
    },
  });
  if (!result.success) throw new AggregateError(result.logs, 'The runtime did not build');
  const names: Record<string, string> = {
    'index.js': 'thane',
    'internal.js': 'thane/runtime',
    'router-exports.js': 'thane/router',
    'hot-exports.js': 'thane/runtime/hot',
  };
  const modules: Record<string, string> = {};
  for (const output of result.outputs) {
    const file = output.path.split(/[\\/]/).at(-1)!;
    const text = await output.text();
    modules[names[file] ?? `thane:${file}`] = text.replace(
      /(["'])\.\/(chunk-\w+\.js)\1/g,
      (_, quote, chunk) => `${quote}thane:${chunk}${quote}`,
    );
  }
  return modules;
};

export const bundleModule = async (entry: string, minify = true): Promise<string> => {
  const result = await Bun.build({
    entrypoints: [join(here, entry)],
    target: 'browser',
    format: 'esm',
    minify,
    plugins: [compilerPlugin],
    throw: false,
  });
  if (!result.success) throw new Error(result.logs.map(String).join('\n'));
  return result.outputs[0]!.text();
};

if (import.meta.main) {
  if (!existsSync(compiler)) throw new Error(`Thane is not built: ${dirname(compiler)}`);
  const code = await bundleModule('compile.ts');
  console.log('compiler bundle', code.length, 'bytes,', Bun.gzipSync(code).length, 'gzip');
}

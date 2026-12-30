/**
 * Bundles the playground's compiler: Thane's own, from `node_modules/thane/dist/compiler`, with Node's modules and
 * its TypeScript replaced by what a worker has (`typescript/standin.ts`). The compiler's source is not copied or changed.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { BunPlugin } from 'bun';
import { cutTypeScript, libraries } from './typescript/cut.js';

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

/** The guards that TypeScript 7 has under another name, with what TypeScript 6 has for each */
const RENAMED: Record<string, string> = {
  isClassLikeDeclaration: 'isClassLike',
  isParameterDeclaration: 'isParameter',
  isPropertySignatureDeclaration: 'isPropertySignature',
  isSignatureDeclaration: 'isFunctionLike',
  isStringLiteralLikeNode: 'isStringLiteralLike',
  isTypeAssertion: 'isTypeAssertionExpression',
};
/** What is kept of TypeScript is what these names need */
const typeScriptInUse = (): string => `export { ${namesInUse().join(', ')} } from 'typescript-6';`;

/** Every name that Thane's compiler and the files here use of TypeScript, as `ts.name` */
const namesInUse = (): string[] => {
  const files = [
    ...[...new Bun.Glob('**/*.js').scanSync(compiler)].map((name) => join(compiler, name)),
    ...['compile.ts', 'language.ts', 'typescript/standin.ts'].map((name) => join(here, name)),
  ];
  const names = new Set<string>();
  // Without the comments, and without the types, which are names of TypeScript too
  const withoutTypes = new Bun.Transpiler({ loader: 'ts' });
  for (const file of files) {
    const text = withoutTypes.transformSync(readFileSync(file, 'utf8'));
    if (!/import \* as ts /.test(text)) continue;
    for (const [, name] of text.matchAll(/\bts\.(\w+)/g)) names.add(RENAMED[name!] ?? name!);
  }
  return [...names].filter((name) => name !== PSEUDO).sort();
};
const PSEUDO = 'isTemplateLiteralLikeNode';

/** `typescript/ast` for all of the compiler */
const syntaxTree = (): string => `
import { SyntaxKind } from 'typescript-6';
export { ${namesInUse().join(', ')} } from 'typescript-6';
export { ${Object.entries(RENAMED)
  .map(([name, known]) => `${known} as ${name}`)
  .join(', ')} } from 'typescript-6';
export const ${PSEUDO} = ({ kind }) =>
  kind === SyntaxKind.TemplateHead || kind === SyntaxKind.TemplateMiddle || kind === SyntaxKind.TemplateTail;
`;

/** With `typescript`, the address of TypeScript: it is loaded from there, and not bundled */
const compilerPlugin = (typescript?: string): BunPlugin => ({
  name: 'thane-in-a-worker',
  setup(build) {
    build.onResolve({ filter: /^node:/ }, ({ path }) => {
      const shim = SHIMS[path];
      if (!shim) throw new Error(`The compiler imports ${path}, which has no shim`);
      return { path: join(here, 'shims', `${shim}.ts`) };
    });
    build.onResolve({ filter: /^thane-compiler\// }, ({ path }) => ({ path: join(compiler, path.slice(15)) }));
    const standin = join(here, 'typescript', 'standin.ts');
    build.onResolve({ filter: /^typescript\/sync$/ }, () => ({ path: standin }));
    build.onResolve({ filter: /^typescript\/ast$/ }, () => ({ path: 'ast', namespace: 'typescript' }));
    build.onResolve({ filter: /^typescript-in-use$/ }, () => ({ path: 'in-use', namespace: 'typescript' }));
    build.onResolve({ filter: /^typescript-6$/ }, () =>
      typescript ? { path: typescript, external: true } : { path: 'cut', namespace: 'typescript' },
    );
    build.onLoad({ filter: /./, namespace: 'typescript' }, ({ path }) => ({
      contents: path === 'cut' ? cutTypeScript() : path === 'ast' ? syntaxTree() : typeScriptInUse(),
      loader: 'js',
    }));
    build.onLoad({ filter: /[\\/]dist[\\/]compiler[\\/]typescript\.js$/ }, () => ({
      contents: `export * from ${JSON.stringify(standin)};`,
      loader: 'js',
    }));
    // An app of the playground has no texts in Markdown
    build.onLoad({ filter: /[\\/]dist[\\/]compiler[\\/]content[\\/][\w-]+\.js$/ }, () => ({
      contents: `
        export const componentCalls = () => undefined;
        export const contentEntries = () => [];
        export const readArticles = () => [];
        export const contentTypes = () => "";
        export const CONTENT_ENTRY = "thane/content";
        export const CONTENT_FOLDER = "";`,
      loader: 'js',
    }));
  },
});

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
  for (const [name, text] of Object.entries(libraries())) files[`/typescript/${name}`] = text;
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

const bundle = async (entry: string, minify: boolean, typescript?: string): Promise<string> => {
  const result = await Bun.build({
    entrypoints: [entry],
    target: 'browser',
    format: 'esm',
    minify,
    plugins: [compilerPlugin(typescript)],
    throw: false,
  });
  if (!result.success) throw new Error(result.logs.map(String).join('\n'));
  return result.outputs[0]!.text();
};

/** The compiler in one file, for the site's own build */
export const bundleForBun = (): Promise<string> => bundle(join(here, 'in-bun.ts'), false);

/**
 * The worker, and TypeScript in a file of its own: that one is the same with every version of Thane, and a reader who
 * has it does not load it again. `place` says where it is served.
 */
export const bundleWorker = async (
  place: (typescript: string) => string,
): Promise<{ worker: string; typescript: string }> => {
  const typescript = await bundle('typescript-in-use', true);
  return { typescript, worker: await bundle(join(here, 'worker.ts'), true, place(typescript)) };
};

if (import.meta.main) {
  if (!existsSync(compiler)) throw new Error(`Thane is not built: ${dirname(compiler)}`);
  for (const [name, code] of Object.entries(await bundleWorker(() => './typescript.js')))
    console.log(name, code.length, 'bytes,', Bun.gzipSync(code).length, 'gzip');
}

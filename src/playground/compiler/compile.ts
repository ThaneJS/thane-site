/**
 * `compile(files, options)`: a project in, its modules, diagnostics and sizes out.
 *
 * It runs the plugins of `thane check` and `thane dev` (the type check, the lint rules, the template compiler, the
 * stylesheets) from the `thane` package itself, over files in memory. What it leaves out is Bun's bundler: each file
 * stays a module of its own, whose imports are given names an import map can hold (`app:/src/main.ts`).
 */
import './shims/process.js';
import { createBuildContext, logger } from 'thane-compiler/utils/index.js';
import { createTypeSource } from 'thane-compiler/utils/callee-kinds.js';
import { applyEdits } from 'thane-compiler/utils/source-editor.js';
import { parse, syntaxErrors } from 'thane-compiler/typescript.js';
import { TSCTypeCheckerPlugin } from 'thane-compiler/plugins/tsc-type-checker/tsc-type-checker.js';
import { ThaneLinterPlugin } from 'thane-compiler/plugins/thane-linter/thane-linter.js';
import { createHotState, hotUpdatePlan } from 'thane-compiler/plugins/component-precompiler/hot-modules.js';
import { ComponentPrecompilerPlugin } from 'thane-compiler/plugins/component-precompiler/component-precompiler.js';
import { GlobalCSSBundlerPlugin } from 'thane-compiler/plugins/global-css-bundler/global-css-bundler.js';
import { flattenDiagnosticMessage } from 'typescript/sync';
import * as ts from 'typescript/ast';
import { transpile } from './typescript/standin.js';
import { existsSync, filesBelow, readFileSync, rmSync, writeFileSync } from './shims/fs.js';
import { dirname, resolve } from './shims/path.js';
import type { CompileDiagnostic, CompileOptions, CompileResult } from './contract.js';

const ROOT = '/app';
const DEFAULT_TSCONFIG = '{ "extends": "thane/tsconfig.json" }';

interface Loaded {
  contents?: string;
  loader?: string;
  errors?: { text: string; location?: { file: string; line?: number; column?: number } | null; detail?: unknown }[];
}
type Load = (args: { path: string; namespace: string }) => Loaded | undefined | Promise<Loaded | undefined>;

/** The files the compiler writes for itself: they are none of the project's */
const isGenerated = (path: string): boolean => path.startsWith(`${ROOT}/.thane/`) || path.includes('/node_modules/');

const writeProject = (files: Record<string, string>): void => {
  const project = new Map(Object.entries(files).map(([name, text]) => [resolve(ROOT, name), text]));
  if (!project.has(`${ROOT}/tsconfig.json`)) project.set(`${ROOT}/tsconfig.json`, DEFAULT_TSCONFIG);
  for (const path of filesBelow(ROOT)) if (!isGenerated(path) && !project.has(path)) rmSync(path);
  for (const [path, text] of project) writeFileSync(path, text);
};

const shown = (file: string): string => (file.startsWith(`${ROOT}/`) ? file.slice(ROOT.length + 1) : file);

/** The file a relative import names, as Bun resolves it */
const resolveImport = (specifier: string, from: string): string | undefined => {
  const path = resolve(dirname(from), specifier);
  const candidates = [path, path.replace(/\.js$/, '.ts'), `${path}.ts`, `${path}/index.ts`, `${path}.json`];
  return candidates.find((candidate) => /\.\w+$/.test(candidate) && existsSync(candidate) && !candidate.endsWith('/'));
};

/** The string literals of a module that name another: `import`, `export … from` and `import('…')` */
const importsOf = (source: ts.SourceFile): ts.StringLiteral[] => {
  const found: ts.StringLiteral[] = [];
  const visit = (node: ts.Node): void => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      if (ts.isStringLiteral(node.moduleSpecifier)) found.push(node.moduleSpecifier);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [specifier] = node.arguments;
      if (specifier && ts.isStringLiteral(specifier)) found.push(specifier);
    }
    node.forEachChild(visit);
  };
  visit(source);
  return found;
};

/**
 * Has every loop call `__turn()` at each turn, on the line it is on. The frame ends a loop there that has no end: only
 * Chrome can take a frame away that does not answer, and in the others such a loop would stop the whole page.
 */
const guardLoops = (source: ts.SourceFile): { start: number; end: number; replacement: string }[] => {
  const edits: { start: number; end: number; replacement: string }[] = [];
  const insert = (at: number, replacement: string): void => void edits.push({ start: at, end: at, replacement });
  const visit = (node: ts.Node): void => {
    if (ts.isWhileStatement(node) || ts.isDoStatement(node) || ts.isForStatement(node) || ts.isForOfStatement(node)) {
      const body = node.statement;
      if (ts.isBlock(body)) insert(body.getStart(source) + 1, 'globalThis.__turn();');
      else {
        insert(body.getStart(source), '{globalThis.__turn();');
        insert(body.end, '}');
      }
    }
    node.forEachChild(visit);
  };
  visit(source);
  return edits;
};

const PACKAGE_ENTRIES = new Set(['thane', 'thane/router', 'thane/runtime', 'thane/runtime/hot']);

/** What `thane dev` adds to a module for its own page to find it by: this page has the modules by name */
const REGISTRATION = '\nimport * as __thane_hot_self from ';

/** What the open page has, and the files that changed since it got it: a build that failed sent it nothing */
let hot = createHotState();
let waiting = new Set<string>();

/** What a source said before is said again without asking: most files are as they were at the last build */
const linked = new Map<string, { contents: string; code: string }>();

export const compile = async (files: Record<string, string>, options: CompileOptions = {}): Promise<CompileResult> => {
  const started = performance.now();
  const entry = resolve(ROOT, options.entry ?? 'src/main.ts');
  writeProject(files);

  const diagnostics: CompileDiagnostic[] = [];
  const add = (diagnostic: CompileDiagnostic): void => void diagnostics.push(diagnostic);
  const own = (d: {
    code: string;
    severity: string;
    message: string;
    fix: string;
    docs: string;
    location?: { file: string; line: number; column: number } | undefined;
  }): void =>
    add({
      code: d.code,
      severity: d.severity === 'warning' ? 'warning' : 'error',
      file: d.location ? shown(d.location.file) : null,
      line: d.location && d.location.line > 0 ? d.location.line : null,
      column: d.location && d.location.line > 0 ? d.location.column : null,
      message: d.message,
      fix: d.fix,
      docs: d.docs,
    });

  const context = await createBuildContext(ROOT);
  const types = createTypeSource();
  context.types = types;
  context.keepGoing = true;
  context.minify = options.minify ?? false;
  if (options.fresh) {
    hot = createHotState();
    waiting = new Set();
  }
  if (options.hot) context.hot = hot;

  const starts: (() => unknown)[] = [];
  const loads: { filter: RegExp; load: Load }[] = [];
  const plugins = [
    TSCTypeCheckerPlugin({
      projectRoot: ROOT,
      types,
      entryPoints: [entry],
      collect: ({ own: ours, config, typeErrors }) => {
        if (config) own(config);
        ours.forEach(own);
        for (const error of typeErrors) {
          add({
            code: `TS${error.code}`,
            severity: 'error',
            file: error.fileName ? shown(error.fileName) : null,
            line: error.startPosition ? error.startPosition.line + 1 : null,
            column: error.startPosition ? error.startPosition.character + 1 : null,
            message: flattenDiagnosticMessage(error, '\n'),
            fix: null,
            docs: null,
          });
        }
      },
    }),
    ThaneLinterPlugin({ severities: {}, types, context, keepGoing: true }),
    ComponentPrecompilerPlugin(context),
    GlobalCSSBundlerPlugin({ minify: options.minify ?? false, ...(options.hot ? { hot } : {}) }),
  ];
  for (const plugin of plugins) {
    plugin.setup({
      onStart: (run) => void starts.push(run),
      onLoad: ({ filter }, load) => void loads.push({ filter, load: load as Load }),
      onResolve: () => undefined,
      onEnd: () => undefined,
      onDispose: () => undefined,
    });
  }

  const modules: Record<string, string> = {};
  const compiled: Record<string, string> = {};
  logger.setLevel('silent');
  logger.collect((diagnostic) => {
    if (diagnostic.severity !== 'info') own(diagnostic as never);
  });
  try {
    if (!existsSync(entry)) {
      add({
        code: 'BUILD',
        severity: 'error',
        file: null,
        line: null,
        column: null,
        message: `There is no ${shown(entry)}: it is the file the app starts from.`,
        fix: null,
        docs: null,
      });
      return { ok: false, entry: '', modules, compiled, diagnostics, stats: { ms: performance.now() - started } };
    }
    await Promise.all(starts.map((run) => run()));

    const queue = [entry];
    const seen = new Set(queue);
    for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
      let contents = readFileSync(file);
      let loader = file.endsWith('.json') ? 'json' : 'ts';
      for (const { filter, load } of loads) {
        if (!filter.test(file)) continue;
        const loaded = await load({ path: file, namespace: 'file' });
        for (const error of loaded?.errors ?? []) {
          if (error.detail === undefined) {
            add({
              code: 'BUILD',
              severity: 'error',
              file: shown(file),
              line: null,
              column: null,
              message: error.text,
              fix: null,
              docs: null,
            });
          }
        }
        if (loaded?.contents === undefined) continue;
        contents = loaded.contents;
        const registration = options.hot ? contents.lastIndexOf(REGISTRATION) : -1;
        if (registration !== -1) contents = contents.slice(0, registration);
        loader = loaded.loader ?? 'js';
        break;
      }
      const name = `app:${file.slice(ROOT.length)}`;
      if (loader === 'json') {
        modules[name] = `export default ${contents.trim() || 'null'};`;
        continue;
      }
      compiled[shown(file)] = contents;
      const known = linked.get(file);
      const source =
        known?.contents === contents
          ? undefined
          : transpile(`${file}.ts`, contents.replaceAll('import.meta.env', '({})'));
      const js = source ?? known!.code;
      const tree = parse(`${file}.js`, js);
      const edits = options.hot ? guardLoops(tree) : [];
      for (const literal of importsOf(tree)) {
        const specifier = literal.text;
        if (PACKAGE_ENTRIES.has(specifier)) continue;
        const target = specifier.startsWith('.') ? resolveImport(specifier, file) : undefined;
        if (!target) {
          const written = readFileSync(file).split('\n');
          const line = written.findIndex((text) => text.includes(`'${specifier}'`) || text.includes(`"${specifier}"`));
          const typed = diagnostics.some((d) => d.file === shown(file) && d.line === line + 1);
          if (!typed) {
            add({
              code: 'BUILD',
              severity: 'error',
              file: shown(file),
              line: line === -1 ? null : line + 1,
              column: line === -1 ? null : 1,
              message: specifier.startsWith('.')
                ? `Could not resolve: "${specifier}"`
                : `The playground has no package "${specifier}": an import names thane or a file of the project.`,
              fix: null,
              docs: null,
            });
          }
          continue;
        }
        edits.push({
          start: literal.getStart(tree),
          end: literal.end,
          replacement: `'app:${target.slice(ROOT.length)}'`,
        });
        if (!seen.has(target)) {
          seen.add(target);
          queue.push(target);
        }
      }
      linked.set(file, { contents, code: js });
      modules[name] = applyEdits(js, edits);
    }
    // A source that does not parse compiles to nothing of use, and TypeScript has said so already
    for (const file of seen) {
      if (!file.endsWith('.ts') || diagnostics.some((d) => d.file === shown(file) && d.severity === 'error')) continue;
      if (syntaxErrors(file, readFileSync(file)).length > 0) {
        add({
          code: 'BUILD',
          severity: 'error',
          file: shown(file),
          line: null,
          column: null,
          message: 'The file does not parse.',
          fix: null,
          docs: null,
        });
      }
    }
  } finally {
    logger.collect(null);
    types.use(null);
  }
  diagnostics.sort(
    (a, b) =>
      (a.file ?? '').localeCompare(b.file ?? '') || (a.line ?? 0) - (b.line ?? 0) || (a.column ?? 0) - (b.column ?? 0),
  );
  const ok = !diagnostics.some(({ severity }) => severity === 'error');
  let update: string[] | null | undefined;
  if (options.hot) {
    for (const file of hot.changed) waiting.add(file);
    if (ok) {
      hot.changed = waiting;
      update = waiting.size === 0 ? [] : (hotUpdatePlan(hot)?.map((file) => `app:${file.slice(ROOT.length)}`) ?? null);
      waiting = new Set();
    }
  }
  return {
    ok,
    entry: `app:${entry.slice(ROOT.length)}`,
    modules: ok ? modules : {},
    compiled: ok ? compiled : {},
    diagnostics,
    stats: { ms: performance.now() - started },
    ...(update === undefined ? {} : { update }),
  };
};

/**
 * The examples of the site: real files in `data/examples/snippets/<id>/` that the Thane CLI compiles and checks.
 *
 * What an example is comes from its folder. Files at its root are a live example. `before/` and `after/` are the two
 * sides of a change, and when `example.json` names a `code`, the first side has to fail with it. A folder for each
 * framework (`thane/`, `react/`, …) is a comparison. `example.json` holds what the files cannot say.
 *
 * Each live side is built twice by the CLI: as a module the page mounts into its own shadow root, and as the project
 * a reader downloads. An example that does not build, or does not fail as it says, fails the site's build.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import type { CompileDiagnostic } from '../playground/compiler/contract.js';
import { WORK, SITE, THANE, THANE_CLI, cached, compilerHash, hash, read, readJson } from './paths.js';

export type ExampleKind = 'live' | 'error' | 'change' | 'static' | 'compare';

export interface ExampleMeta {
  title: string;
  /** One sentence on what it shows */
  summary: string;
  kind?: ExampleKind;
  /** The order of its files; the first is the one that shows */
  files?: string[];
  /** The component that is mounted, when the first file exports more than one */
  component?: string;
  /** The code that `before/` has to fail with */
  code?: string;
  /** Lines to mark in the first file */
  mark?: string;
  /** `click`: the example waits for its button, because it is heavy */
  run?: 'click';
  /** It uses the router or the whole page, so it runs in a frame of its own */
  frame?: boolean;
  /** The height its result is given before it is there, in pixels */
  height?: number;
  /** Why a side that is not Thane's is not compiled here */
  unchecked?: string;
}

export type Files = Record<string, string>;

/** What the check says, with the line it says it of */
export interface SideDiagnostic extends CompileDiagnostic {
  sourceLine?: string | null;
}

export interface Side {
  name: string;
  files: Files;
  /** What `thane check --json` says of it */
  diagnostics: SideDiagnostic[];
  /** The module the page mounts, when the side runs */
  module?: { code: string; bytes: number; gzip: number; brotli: number };
  /** The built site of an example that runs in a frame: each file by its path */
  site?: Files;
}

export interface Example {
  id: string;
  meta: Required<Pick<ExampleMeta, 'title' | 'summary' | 'kind'>> & ExampleMeta;
  /** One side, or two of a change, or one a framework */
  sides: Side[];
  /** The hash of its files, which names what is made from it */
  key: string;
}

/** Where a file of an example is in its project: beside its code, but for the texts of an app */
export const inProject = (files: Files): Files =>
  Object.fromEntries(
    Object.entries(files).map(([name, text]) => [name.startsWith('content/') ? name : `src/${name}`, text]),
  );
/** An app with texts is built by the CLI alone: the compiler of the playground reads no `content/` folder */
export const hasTexts = ({ sides }: Example): boolean =>
  sides.some(({ files }) => Object.keys(files).some((name) => name.startsWith('content/') || name === 'build.ts'));

export const SNIPPETS = `${SITE}/data/examples/snippets`;
const TSCONFIG = '{\n  "extends": "thane/tsconfig.json"\n}\n';
/**
 * The router knows no path in front of the app's own, so an app with routes starts at `/` of its history. A reload then
 * asks the site for the app's address: the frame's name tells `src/main.ts` which app to go back to, and `?at=` where
 * the visitor was in it.
 */
export const AT_THE_ROOT = `
    <script>
      window.name = location.pathname;
      history.replaceState(null, '', new URLSearchParams(location.search).get('at') || '/' + location.search + location.hash);
    </script>`;
export const INDEX_HTML = (title: string, more = ''): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <link rel="stylesheet" href="/example.css" />${more}
  </head>
  <body></body>
</html>
`;

const filesOf = (folder: string, prefix = ''): Files => {
  const files: Files = {};
  for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (entry.isDirectory()) Object.assign(files, filesOf(join(folder, entry.name), `${prefix}${entry.name}/`));
    else if (!(prefix === '' && entry.name === 'example.json'))
      files[prefix + entry.name] = read(join(folder, entry.name));
  }
  return files;
};

/** The names a file exports as components or pages, in their order */
export const componentsOf = (text: string): string[] =>
  [...text.matchAll(/^export const (\w+)(?::[^=]+)? = (?:defineComponent|definePage)\b/gm)].map((match) => match[1]!);

/** The file that shows first: the one named so, else the first component's */
const inOrder = (files: Files, order: string[] | undefined): Files => {
  const names = Object.keys(files);
  const rank = (name: string): number => {
    const at = order?.indexOf(name) ?? -1;
    if (at !== -1) return at;
    return (
      100 +
      (name === 'main.ts'
        ? 50
        : /(?:^|\/)components\/[^/]+\.ts$/.test(name)
          ? 0
          : name.endsWith('.ts')
            ? 10
            : name.endsWith('.css')
              ? 20
              : 30)
    );
  };
  return Object.fromEntries(
    names.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1)).map((name) => [name, files[name]!]),
  );
};

/** The component a live example mounts, and its file */
const mainComponent = (id: string, files: Files, named: string | undefined): { name: string; file: string } => {
  for (const [file, text] of Object.entries(files)) {
    if (!file.endsWith('.ts')) continue;
    const found = componentsOf(text);
    const name = named ? found.find((one) => one === named) : found.at(-1);
    if (name) return { name, file };
  }
  throw new Error(`data/examples/snippets/${id}: no file exports ${named ?? 'a component'}`);
};

const importOf = (file: string): string => `./${file.replace(/\.ts$/, '.js')}`;

/** The entry a reader sees and downloads: the example's own, or the two lines that mount its component */
export const entryOf = (id: string, files: Files, named: string | undefined): string => {
  if (files['main.ts']) return files['main.ts'];
  const { name, file } = mainComponent(id, files, named);
  return `import { mount } from 'thane';\nimport { ${name} } from '${importOf(file)}';\n\nmount(${name});\n`;
};

const run = async (args: string[], cwd: string): Promise<{ code: number; out: string; err: string }> => {
  const process_ = Bun.spawn(['bun', THANE_CLI, ...args], {
    cwd,
    stdout: 'pipe',
    stderr: 'pipe',
    env: { ...process.env, NO_COLOR: '1' },
  });
  const [out, err, code] = await Promise.all([
    new Response(process_.stdout).text(),
    new Response(process_.stderr).text(),
    process_.exited,
  ]);
  return { code, out, err };
};

/** A project folder for a side, with `thane` linked into it */
const projectFolder = (name: string, files: Files): string => {
  const folder = `${WORK}/projects/${name}`;
  rmSync(`${folder}/src`, { recursive: true, force: true });
  rmSync(`${folder}/dist`, { recursive: true, force: true });
  rmSync(`${folder}/content`, { recursive: true, force: true });
  for (const [file, text] of Object.entries(files)) {
    const path = `${folder}/${file}`;
    mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true });
    writeFileSync(path, text);
  }
  const link = `${folder}/node_modules/thane`;
  if (!existsSync(link)) {
    mkdirSync(`${folder}/node_modules`, { recursive: true });
    symlinkSync(THANE, link, 'junction');
  }
  return folder;
};

const sizes = (code: string): { bytes: number; gzip: number; brotli: number } => ({
  bytes: Buffer.byteLength(code),
  gzip: Bun.gzipSync(code, { level: 9 }).length,
  brotli: brotliCompressSync(code).length,
});

const textFiles = (folder: string, prefix = ''): Files => {
  const files: Files = {};
  for (const name of readdirSync(folder)) {
    if (statSync(join(folder, name)).isDirectory())
      Object.assign(files, textFiles(join(folder, name), `${prefix}${name}/`));
    else if (!/\.(png|jpe?g|webp|avif|gif|ico|woff2)$/.test(name))
      files[prefix + name] = readFileSync(join(folder, name), 'utf8');
  }
  return files;
};

const parseDiagnostics = (out: string): CompileDiagnostic[] =>
  out
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => {
      const diagnostic = JSON.parse(line) as CompileDiagnostic;
      return { ...diagnostic, file: diagnostic.file?.replace(/^src\//, '') ?? null };
    });

/** Builds one side of an example with the CLI, or checks it when it is there to fail */
const makeSide = async (id: string, side: string, files: Files, meta: ExampleMeta, runs: boolean): Promise<Side> => {
  const sources = inProject(files);
  const entry =
    files['main.ts'] ??
    (runs
      ? entryOf(id, files, meta.component)
      : Object.keys(files)
          .filter((name) => name.endsWith('.ts'))
          .map((name) => `import '${importOf(name)}';`)
          .join('\n'));
  const css = existsSync(`${SITE}/src/styles/example.css`) ? read(`${SITE}/src/styles/example.css`) : '';
  const key = hash(
    compilerHash,
    side,
    JSON.stringify(sources),
    entry,
    String(runs),
    String(meta.frame ?? false),
    'v6',
    meta.frame ? css : '',
  );
  return cached(`example-${id}`, key, async () => {
    const project: Files = {
      ...sources,
      'src/main.ts': entry,
      'tsconfig.json': TSCONFIG,
      'index.html': INDEX_HTML(meta.title),
    };
    const name = `${id}-${side}`;
    const result: Side = { name: side, files, diagnostics: [] };
    if (!runs) {
      const folder = projectFolder(name, project);
      const checked = await run(['check', '--json'], folder);
      result.diagnostics = parseDiagnostics(checked.out).map((one) => ({
        ...one,
        sourceLine: files[one.file ?? '']?.split('\n')[(one.line ?? 0) - 1]?.trim() ?? null,
      }));
      if (checked.code !== 0 && result.diagnostics.length === 0)
        throw new Error(`${id}: thane check failed: ${checked.err || checked.out}`);
      return result;
    }
    if (meta.frame) {
      const folder = projectFolder(name, {
        ...project,
        'index.html': INDEX_HTML(meta.title, AT_THE_ROOT),
        'public/example.css': css,
      });
      const built = await run(['build', '--prod', '--no-drop-console', '--base', `/x/${id}/`], folder);
      if (built.code !== 0) throw new Error(`data/examples/snippets/${id} does not build:\n${built.err}${built.out}`);
      result.site = textFiles(`${folder}/dist`);
      const scripts = Object.entries(result.site).filter(([file]) => file.endsWith('.js'));
      result.module = { code: '', ...sizes(scripts.map(([, code]) => code).join('\n')) };
      return result;
    }
    const { name: component, file } = mainComponent(id, files, meta.component);
    project['src/embed.ts'] = `import { mount } from 'thane';
import { ${component} } from '${importOf(file)}';

export const start = (target: HTMLElement, root: ShadowRoot, log: object) => {
  Object.assign(import.meta, { root, log });
  return mount(${component}, { target });
};
`;
    project['thane.config.json'] = JSON.stringify({
      entry: './src/embed.ts',
      define: {
        // Its stylesheets go to its own root, and what it logs to its own console
        'document.adoptedStyleSheets': 'import.meta.root.adoptedStyleSheets',
        ...Object.fromEntries(
          ['log', 'info', 'warn', 'error', 'debug'].map((level) => [`console.${level}`, `import.meta.log.${level}`]),
        ),
      },
    });
    const folder = projectFolder(name, project);
    const built = await run(['build', '--prod', '--no-drop-console', '--no-splitting'], folder);
    if (built.code !== 0)
      throw new Error(`data/examples/snippets/${id} (${side}) does not build:\n${built.err}${built.out}`);
    const warnings = built.err.split('\n').filter((line) => / warning THANE\d+/.test(line));
    if (warnings.length > 0)
      throw new Error(`data/examples/snippets/${id} (${side}) builds with a warning:\n${warnings.join('\n')}`);
    const script = readdirSync(`${folder}/dist`).find((one) => one.endsWith('.js'))!;
    const code = readFileSync(`${folder}/dist/${script}`, 'utf8');
    result.module = { code, ...sizes(code) };
    return result;
  });
};

/** Builds a whole project, to be served under `base`, where it runs in a frame of the site or in a tab */
export const buildProject = async (
  name: string,
  files: Files,
  base: string,
): Promise<{ site: Record<string, string>; gzip: number }> => {
  const page = files['index.html'];
  if (!page) throw new Error(`${name} has no index.html`);
  const folder = projectFolder(name, { ...files, 'index.html': page.replace('</head>', `${AT_THE_ROOT}\n  </head>`) });
  const built = await run(['build', '--prod', '--base', base], folder);
  if (built.code !== 0) throw new Error(`${name} does not build:\n${built.err}${built.out}`);
  const site = textFiles(`${folder}/dist`);
  const scripts = Object.entries(site).filter(([file]) => file.endsWith('.js'));
  return { site, gzip: scripts.reduce((sum, [, code]) => sum + sizes(code).gzip, 0) };
};

/** What `thane check` says of a project of its own files: `main.ts` and what it imports */
export const checkProject = (name: string, files: Files): Promise<CompileDiagnostic[]> =>
  cached('check', hash(compilerHash, name, JSON.stringify(files)), async () => {
    const sources = Object.fromEntries(Object.entries(files).map(([file, text]) => [`src/${file}`, text]));
    const folder = projectFolder(name, { ...sources, 'tsconfig.json': TSCONFIG, 'index.html': INDEX_HTML('Thane') });
    const checked = await run(['check', '--json'], folder);
    const diagnostics = parseDiagnostics(checked.out);
    if (checked.code !== 0 && diagnostics.length === 0)
      throw new Error(`${name}: thane check failed: ${checked.err || checked.out}`);
    return diagnostics;
  });

/** TypeScript and TSX of another framework are parsed, which finds a slip of the pen; the rest says why it is not */
const checkForeign = (id: string, side: string, files: Files, meta: ExampleMeta): void => {
  const transpilers = {
    ts: new Bun.Transpiler({ loader: 'ts' }),
    tsx: new Bun.Transpiler({ loader: 'tsx' }),
    jsx: new Bun.Transpiler({ loader: 'jsx' }),
    js: new Bun.Transpiler({ loader: 'js' }),
  };
  for (const [file, text] of Object.entries(files)) {
    const extension = file.slice(file.lastIndexOf('.') + 1) as keyof typeof transpilers;
    try {
      transpilers[extension]?.transformSync(text);
    } catch (error) {
      throw new Error(`data/examples/snippets/${id}/${side}/${file} does not parse: ${String(error)}`);
    }
  }
  if (!meta.unchecked)
    throw new Error(
      `data/examples/snippets/${id}: ${side} is not compiled here, and example.json has no \`unchecked\` that says why`,
    );
};

export const exampleIds = (): string[] =>
  existsSync(SNIPPETS)
    ? readdirSync(SNIPPETS)
        .filter((name) => existsSync(`${SNIPPETS}/${name}/example.json`))
        .sort()
    : [];

export const loadExample = async (id: string): Promise<Example> => {
  const folder = `${SNIPPETS}/${id}`;
  const written = readJson<ExampleMeta>(`${folder}/example.json`);
  for (const field of ['title', 'summary'] as const)
    if (!written[field]) throw new Error(`data/examples/snippets/${id}/example.json has no ${field}`);
  const folders = readdirSync(folder).filter((name) => statSync(join(folder, name)).isDirectory());
  const kind: ExampleKind =
    written.kind ??
    (folders.includes('before')
      ? written.code
        ? 'error'
        : 'change'
      : folders.includes('thane')
        ? 'compare'
        : written.code
          ? 'error'
          : 'live');
  const meta = { ...written, kind };
  const key = hash(JSON.stringify(filesOf(folder)), JSON.stringify(written));
  const sides: Side[] = [];
  const sideFiles = (name: string): Files => inOrder(filesOf(join(folder, name)), written.files);

  if (kind === 'compare') {
    for (const name of ['thane', ...folders.filter((one) => one !== 'thane').sort()]) {
      const files = sideFiles(name);
      if (name === 'thane') sides.push(await makeSide(id, name, files, meta, true));
      else {
        checkForeign(id, name, files, meta);
        sides.push({ name, files, diagnostics: [] });
      }
    }
  } else if (folders.includes('before')) {
    const before = sideFiles('before');
    // A change from something that builds runs on both sides; an error is there to fail
    sides.push(await makeSide(id, 'before', before, meta, kind === 'change'));
    if (folders.includes('after')) sides.push(await makeSide(id, 'after', sideFiles('after'), meta, true));
  } else {
    const files = inOrder(filesOf(folder), written.files);
    if (Object.keys(files).length === 0) throw new Error(`data/examples/snippets/${id} has no files`);
    sides.push(await makeSide(id, 'example', files, meta, kind === 'live'));
  }

  const missing = (written.files ?? []).filter((name) => !sides.some(({ files }) => name in files));
  if (missing.length > 0)
    throw new Error(`data/examples/snippets/${id}/example.json lists ${missing.join(', ')}, and there is no such file`);

  if (kind === 'error') {
    const found = sides[0]!.diagnostics.map(({ code }) => code);
    if (!written.code)
      throw new Error(`data/examples/snippets/${id}/example.json names no \`code\` for an error example`);
    if (!found.includes(written.code)) {
      throw new Error(
        `data/examples/snippets/${id} should fail with ${written.code}, and thane check says ${found.join(', ') || 'nothing'}`,
      );
    }
  }
  const refused = kind === 'static' ? sides[0]!.diagnostics.find(({ severity }) => severity === 'error') : undefined;
  if (refused)
    throw new Error(`data/examples/snippets/${id}/${refused.file}:${refused.line}: ${refused.code} ${refused.message}`);
  return { id, meta, sides, key };
};

/** The project a reader opens in the playground or downloads: the last side, which is the one that works */
export const projectOf = (example: Example): Files => {
  const side = example.meta.kind === 'compare' ? example.sides[0]! : example.sides.at(-1)!;
  const files = inProject(side.files);
  // Files that are only read, such as a store by itself or a page without its routes, have nothing to mount
  const texts = Object.values(side.files);
  const read = example.meta.kind === 'static' && texts.some((text) => text.includes('definePage('));
  if (!read && texts.some((text) => componentsOf(text).length > 0))
    files['src/main.ts'] ??= entryOf(example.id, side.files, example.meta.component);
  return files;
};

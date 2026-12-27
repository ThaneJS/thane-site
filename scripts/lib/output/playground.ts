/** The files of the playground: its compiler with TypeScript, Thane's runtime, and the page that runs an app */
import { readFileSync } from 'node:fs';
import { bundleModule, packageFiles, runtimeModules } from '../../../src/playground/compiler/build.js';
import { projectOf } from '../examples.js';
import { PUBLIC, SITE, WORK, cached, compilerHash, hash, read, write } from '../paths.js';
import type { Site } from '../site.js';

const sources = (folder: string): string =>
  [...new Bun.Glob('**/*.ts').scanSync(`${SITE}/src/playground/${folder}`)]
    .sort()
    .map((name) => read(`${SITE}/src/playground/${folder}/${name}`))
    .join('\n');

const WASM = `${SITE}/node_modules/@typescript/typescript-wasip1-wasm/lib/tsc.wasm`;

/** The frame's script is written into its page: with the sandbox, the page has no origin to load a script from */
const framePage = async (): Promise<string> => {
  const built = await Bun.build({
    entrypoints: [`${SITE}/src/playground/preview/frame.ts`],
    target: 'browser',
    format: 'iife',
    minify: true,
  });
  if (!built.success) throw new Error(built.logs.map(String).join('\n'));
  const script = (await built.outputs[0]!.text()).trim().replaceAll('</script', '<\\/script');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Preview</title>
<style>@font-face{font-family:Archivo;src:url(/fonts/archivo.woff2);font-weight:100 900}</style>
</head>
<body><script>${script}</script></body>
</html>
`;
};

/** What the playground loads, by names that carry a hash of what is in them */
export interface PlaygroundFiles {
  worker: string;
  typescript: string;
  types: string;
  runtime: string;
}

/** Each example as a project, and the list of them */
const writeProjects = (loaded: Site): void => {
  const list: { id: string; title: string; group: string }[] = [];
  for (const example of loaded.examples.values()) {
    const files = projectOf(example);
    // A file that is only read has no app to run
    if (!files['src/main.ts']) continue;
    const [first] = loaded.shownOn.get(example.id) ?? [];
    write(`${PUBLIC}/playground/examples/${example.id}.json`, JSON.stringify({ title: example.meta.title, files }));
    list.push({
      id: example.id,
      title: example.meta.title,
      group: (first && loaded.pages.get(first)?.front.title) ?? 'Examples',
    });
  }
  for (const step of loaded.tutorial.flatMap((chapter) => chapter.steps)) {
    const inSource = (files: Record<string, string>): Record<string, string> =>
      Object.fromEntries(Object.entries(files).map(([name, text]) => [`src/${name}`, text]));
    write(
      `${PUBLIC}/_lessons${step.path.slice('/learn'.length)}.json`,
      JSON.stringify({ open: `src/${step.open}`, start: inSource(step.start), answer: inSource(step.answer) }),
    );
  }
  write(
    `${PUBLIC}/_lessons/index.json`,
    JSON.stringify(
      loaded.tutorial.map((chapter) => ({
        title: chapter.title,
        steps: chapter.steps.map(({ path, title, challenge }) => ({ path, title, challenge })),
      })),
    ),
  );
  list.sort((a, b) => a.group.localeCompare(b.group) || a.title.localeCompare(b.title));
  write(`${PUBLIC}/playground/examples/index.json`, JSON.stringify(list));
};

export const writePlayground = async (loaded: Site): Promise<PlaygroundFiles> => {
  writeProjects(loaded);
  const [worker, runtime] = await Promise.all([
    cached('playground-worker', hash(compilerHash, sources('compiler'), 'v1'), () => bundleModule('worker.ts')),
    cached('playground-runtime', hash(compilerHash, read(`${SITE}/src/playground/compiler/build.ts`), 'v1'), () =>
      runtimeModules(),
    ),
  ]);
  const wasm = readFileSync(WASM);
  const packed = `${WORK}/cache/tsc-${hash(wasm).slice(0, 12)}.gz`;
  if (!(await Bun.file(packed).exists())) write(packed, Bun.gzipSync(wasm, { level: 9 }));

  const put = (name: string, extension: string, content: string | Uint8Array): string => {
    const address = `/playground/${name}-${hash(content).slice(0, 10)}.${extension}`;
    write(`${PUBLIC}${address}`, content);
    return address;
  };
  const files: PlaygroundFiles = {
    worker: put('compiler', 'js', worker),
    // Not `.gz`: some hosts say of such a file that it is compressed, and the browser would unpack it
    typescript: put('typescript', 'bin', readFileSync(packed)),
    types: put('types', 'json', JSON.stringify(packageFiles())),
    runtime: put('runtime', 'json', JSON.stringify(runtime)),
  };
  write(`${PUBLIC}/preview.html`, await framePage());
  write(`${PUBLIC}/playground/files.json`, JSON.stringify(files));
  return files;
};

/** The files of the playground: its compiler with TypeScript, Thane's runtime, and the page that runs an app */
import { bundleWorker, packageFiles, runtimeModules } from '../playground/compiler/build.js';
import { hasTexts, projectOf } from './examples.js';
import type { SiteFiles } from './files.js';
import { SITE, cached, compilerHash, hash, read } from './paths.js';
import type { Site } from './site.js';

const sources = (folder: string): string =>
  [...new Bun.Glob('**/*.ts').scanSync(`${SITE}/src/playground/${folder}`)]
    .sort()
    .map((name) => read(`${SITE}/src/playground/${folder}/${name}`))
    .join('\n');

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

/** Each example as a project, and the list of them */
const projects = (loaded: Site): SiteFiles => {
  const written: SiteFiles = {};
  const list: { id: string; title: string; group: string }[] = [];
  for (const example of loaded.examples.values()) {
    const files = projectOf(example);
    // A file that is only read has no app to run
    if (!files['src/main.ts'] || hasTexts(example)) continue;
    const [first] = loaded.shownOn.get(example.id) ?? [];
    written[`/playground/examples/${example.id}.json`] = JSON.stringify({ title: example.meta.title, files });
    list.push({
      id: example.id,
      title: example.meta.title,
      group: (first && loaded.pages.get(first)?.front.title) ?? 'Examples',
    });
  }
  for (const step of loaded.tutorial.flatMap((chapter) => chapter.steps)) {
    const inSource = (files: Record<string, string>): Record<string, string> =>
      Object.fromEntries(Object.entries(files).map(([name, text]) => [`src/${name}`, text]));
    written[`/_lessons${step.path.slice('/learn'.length)}.json` as `/${string}`] = JSON.stringify({
      open: `src/${step.open}`,
      start: inSource(step.start),
      answer: inSource(step.answer),
    });
  }
  written['/_lessons/index.json'] = JSON.stringify(
    loaded.tutorial.map((chapter) => ({
      title: chapter.title,
      steps: chapter.steps.map(({ path, title, challenge }) => ({ path, title, challenge })),
    })),
  );
  list.sort((a, b) => a.group.localeCompare(b.group) || a.title.localeCompare(b.title));
  written['/playground/examples/index.json'] = JSON.stringify(list);
  return written;
};

const addressOf = (typescript: string): string => `./typescript-${hash(typescript).slice(0, 10)}.js`;

export const playgroundFiles = async (loaded: Site): Promise<SiteFiles> => {
  const written = projects(loaded);
  const [code, runtime] = await Promise.all([
    cached('playground-worker', hash(compilerHash, sources('compiler'), 'v2'), () => bundleWorker(addressOf)),
    cached('playground-runtime', hash(compilerHash, read(`${SITE}/src/playground/compiler/build.ts`), 'v1'), () =>
      runtimeModules(),
    ),
  ]);

  const put = (name: string, extension: string, content: string): string => {
    const address = `/playground/${name}-${hash(content).slice(0, 10)}.${extension}` as const;
    written[address] = content;
    return address;
  };
  put('typescript', 'js', code.typescript);
  // By names that carry a hash of what is in them
  const files = {
    worker: put('compiler', 'js', code.worker),
    types: put('types', 'json', JSON.stringify(packageFiles())),
    runtime: put('runtime', 'json', JSON.stringify(runtime)),
  };
  written['/preview/index.html'] = await framePage();
  written['/playground/files.json'] = JSON.stringify(files);
  return written;
};

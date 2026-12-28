/**
 * The site while you work on it, at http://localhost:4200:   bun run dev
 *
 * Thane's own dev server runs the app, and an edit in `src/` shows at once with its state kept. The texts, the examples
 * and the data are made into the parts the app loads, and made again when a file of theirs changes: the page reloads by
 * itself. What a page looks like in its file, with its head and without scripts, is for `bun run build` to show.
 */
import { statSync, watch } from 'node:fs';
import { writeExamples } from './lib/output/assets.js';
import { appEnvironment, HTML, writeEntryPage } from './lib/output/thane-build.js';
import { buildPages, writePublic } from './lib/output/public.js';
import { PUBLIC, SITE, THANE_CLI, removeOthers, write } from './lib/paths.js';
import { fragmentOf, loadSite } from './lib/site.js';

const fragmentFile = (path: string): string => `${PUBLIC}/_content${path === '/' ? '/index' : path}.html`;

/** Makes the pages: all of them, or those of the files that changed */
const makePages = async (changed: string[]): Promise<void> => {
  const started = performance.now();
  const loaded = await loadSite();
  const own = new Set<string>();
  // A page of `content/pages/` is itself again, and an example is on the pages that name it. A figure may be on any page
  const some = changed.every((file) => {
    const example = loaded.examples.get(/^content\/examples\/snippets\/([^/]+)\//.exec(file)?.[1] ?? '');
    if (example) {
      writeExamples([example]);
      for (const path of loaded.shownOn.get(example.id) ?? []) own.add(loaded.pages.get(path)?.file ?? '');
    } else own.add(file);
    return example !== undefined || /^content\/pages\/.*\.md$/.test(file);
  });
  let count = 0;
  const problems = [...loaded.problems];
  if (some && changed.length > 0) {
    for (const page of loaded.pages.values()) {
      if (!own.has(page.file)) continue;
      try {
        write(fragmentFile(page.path), fragmentOf(await loaded.build(page)));
        count++;
      } catch (error) {
        problems.push(error instanceof Error ? error.message : String(error));
      }
    }
  } else {
    const { built, problems: found } = await buildPages(loaded);
    problems.push(...found);
    problems.push(...(await writePublic(loaded, built)).problems);
    for (const one of built) write(fragmentFile(one.data.path), fragmentOf(one));
    // A page with a mistake in it was not made: it stays as it was until the mistake is out
    if (problems.length === 0) removeOthers(PUBLIC);
    count = built.length;
  }
  for (const one of new Set(problems)) console.error(`✗ ${one}`);
  console.log(
    `${count} ${count === 1 ? 'page' : 'pages'} made in ${((performance.now() - started) / 1000).toFixed(1)} s`,
  );
};

if (process.argv.includes('--pages')) {
  // In a process of its own, as a module that has read its files keeps what it read
  await makePages(process.argv.slice(process.argv.indexOf('--pages') + 1));
} else {
  const folders = ['content', 'src/static', 'src/styles'];
  const own = (file: string): boolean => !/(^|\/)(\.|node_modules|dist)|~$/.test(file) && /\.\w+$/.test(file);
  const timeOf = (file: string): number | undefined => statSync(`${SITE}/${file}`, { throwIfNoEntry: false })?.mtimeMs;
  /** When each file was last written. Windows tells of a file that was only read too: by a search, or by this build */
  const times = new Map<string, number | undefined>();
  for (const folder of folders)
    for (const name of new Bun.Glob(`${folder}/**/*`).scanSync(SITE)) {
      const file = name.replaceAll('\\', '/');
      if (own(file)) times.set(file, timeOf(file));
    }

  await writeEntryPage();
  await makePages([]);
  const thane = Bun.spawn(
    [
      'bun',
      THANE_CLI,
      'dev',
      '--public',
      PUBLIC,
      '--html',
      HTML,
      '--out',
      `${SITE}/.build/dev`,
      ...process.argv.slice(2),
    ],
    {
      cwd: SITE,
      stdio: ['inherit', 'inherit', 'inherit'],
      // Thane's server gives an address without a file to the app, so the file is named
      env: { ...process.env, ...(await appEnvironment()), THANE_SITE_PREVIEW: '/preview.html' },
    },
  );

  const waiting = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  const run = async (): Promise<void> => {
    if (running || waiting.size === 0) return;
    running = true;
    const files = [...waiting];
    waiting.clear();
    await Bun.spawn(['bun', import.meta.path, '--pages', ...files], {
      cwd: SITE,
      stdio: ['ignore', 'inherit', 'inherit'],
    }).exited;
    running = false;
    void run();
  };
  for (const folder of folders) {
    watch(`${SITE}/${folder}`, { recursive: true }, (_event, name) => {
      // A folder is named too when a file in it changes
      const file = `${folder}/${name}`.replaceAll('\\', '/');
      if (!name || !own(file)) return;
      const time = timeOf(file);
      if (time === times.get(file)) return;
      times.set(file, time);
      waiting.add(file);
      clearTimeout(timer);
      timer = setTimeout(() => void run(), 120);
    });
  }
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => thane.kill());
  process.exit(await thane.exited);
}

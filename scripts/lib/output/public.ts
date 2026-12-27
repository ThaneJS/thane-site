/** Everything beside the pages: `.build/public/` is copied to the root of the built site, and served by `bun run dev` */
import { SITE, PUBLIC, emptyFolder, inTurns, write } from '../paths.js';
import type { BuiltPage, Site } from '../site.js';
import { writeApps, writeAssets, writeExamples } from './assets.js';
import { writeData, writeFeeds, writeTexts } from './endpoints.js';
import { writePlayground } from './playground.js';
import { searchFiles } from './search-index.js';

/** The day each file last changed, from version control */
export const changedDays = (): ((page: BuiltPage) => string) => {
  const changes = new Map<string, string>();
  const log = Bun.spawnSync(['git', 'log', '--format=@%cs', '--name-only'], { cwd: SITE });
  let day = '';
  for (const line of log.stdout.toString().split('\n')) {
    if (line.startsWith('@')) day = line.slice(1);
    else if (line && !changes.has(line)) changes.set(line, day);
  }
  const today = new Date().toISOString().slice(0, 10);
  return ({ page, data }) => changes.get(page.file) ?? data.checkedDate ?? today;
};

/** All pages of the site, in the order of its own list, and what is wrong with any of them */
export const buildPages = async (loaded: Site): Promise<{ built: BuiltPage[]; problems: string[] }> => {
  const built: BuiltPage[] = [];
  const problems: string[] = [];
  await inTurns([...loaded.pages.values()], 12, async (page) => {
    try {
      built.push(await loaded.build(page));
    } catch (error) {
      problems.push(error instanceof Error ? error.message : String(error));
    }
  });
  const order = [...loaded.pages.keys()];
  built.sort((a, b) => order.indexOf(a.data.path) - order.indexOf(b.data.path));
  return { built, problems };
};

export const writePublic = async (loaded: Site, built: BuiltPage[]): Promise<{ problems: string[] }> => {
  const problems: string[] = [];
  emptyFolder(PUBLIC);
  await writeAssets();
  writeExamples(loaded.examples.values());
  await writeApps(problems);
  await writePlayground(loaded);
  writeTexts(loaded, built);
  writeData(loaded, built);
  writeFeeds(built, changedDays());
  write(`${PUBLIC}/_content/nav.json`, JSON.stringify(loaded.navigation));
  const printed = new Map<string, string>();
  for (const example of loaded.examples.values()) {
    for (const one of example.sides[0]?.diagnostics ?? [])
      printed.set(one.code, `${printed.get(one.code) ?? ''} ${one.message}`.trim());
  }
  const { index, texts } = searchFiles(built, printed, loaded.api);
  write(`${PUBLIC}/_search/index.json`, JSON.stringify(index));
  write(`${PUBLIC}/_search/texts.json`, JSON.stringify(texts));
  return { problems };
};

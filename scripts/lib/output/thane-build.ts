/** Runs Thane's own build over the app */
import { readFileSync, rmSync } from 'node:fs';
import { site } from '../../../site.config.js';
import { DIST, PUBLIC, SITE, THANE_CLI, WORK, cached, read, thanePackage, write } from '../paths.js';
import { inlineScript } from './assets.js';
import { COMMON_HEAD } from './heads.js';
import { opened, toOpen } from './open-pages.js';

/** The stars of the repository, asked for when the site is built. Without an answer the header has none */
const stars = async (): Promise<string> => {
  const day = new Date().toISOString().slice(0, 10);
  try {
    return await cached('stars', day, async () => {
      const response = await fetch(`https://api.github.com/repos/${new URL(site.repository).pathname.slice(1)}`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) throw new Error(String(response.status));
      return String(((await response.json()) as { stargazers_count: number }).stargazers_count);
    });
  } catch {
    return '';
  }
};

/** What the app is told of the site: each value is written into the script */
export const appEnvironment = async (): Promise<Record<string, string>> => ({
  THANE_SITE_URL: site.url,
  THANE_SITE_VERSION: thanePackage.version,
  THANE_SITE_STARS: await stars(),
  THANE_SITE_REPOSITORY: site.repository,
  /** The page that runs a visitor's app: `/preview`, which the host answers with `preview.html` */
  THANE_SITE_PREVIEW: `${site.previewOrigin}/preview`,
});

export const HTML = `${WORK}/index.html`;
const entryPage = async (): Promise<string> => {
  const script = await inlineScript();
  return read(`${SITE}/src/index.html`)
    .replace('<!--common-->', COMMON_HEAD)
    .replace(/<script>\s*\/\*preferences\*\/\s*<\/script>/, () => `<script>${script}</script>`);
};
export const writeEntryPage = async (): Promise<void> => write(HTML, await entryPage());

export const buildApp = async (): Promise<void> => {
  // Thane opens the pages of the app as well: `plainPage` and `build.ts` take out what they have for that
  const html = `${WORK}/build/index.html`;
  write(html, toOpen(await entryPage()));
  rmSync(DIST, { recursive: true, force: true });
  const running = Bun.spawn(
    ['bun', THANE_CLI, 'build', '--prod', '--prerender', '--public', PUBLIC, '--out', DIST, '--html', html],
    { cwd: SITE, stdout: 'pipe', stderr: 'pipe', env: { ...process.env, ...(await appEnvironment()), NO_COLOR: '1' } },
  );
  const [out, err, code] = await Promise.all([
    new Response(running.stdout).text(),
    new Response(running.stderr).text(),
    running.exited,
  ]);
  write(`${WORK}/thane-build.log`, `${out}\n${err}`);
  if (code !== 0) throw new Error(`thane build failed:\n${err}\n${out}`);
};

/** The page of the app as Thane's build wrote it, without what it says of one address: each page has its own */
export const plainPage = (): string =>
  opened(readFileSync(`${DIST}/200.html`, 'utf8'))
    .replace(/<title>[^<]*<\/title>/, '')
    .replace(/<meta (?:name="(?:description|robots|twitter:[^"]*)"|property="og:[^"]*")[^>]*>/g, '')
    .replace(/<link rel="canonical"[^>]*>/g, '');

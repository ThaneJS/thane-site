/**
 * Serves `dist/` as the host will: the files with the rules of `_headers` and `_redirects`, and what `_routes.json`
 * gives to the function through `functions/_middleware.ts` itself.   bun run serve [--port 4321]
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { answer } from '../functions/_middleware.js';
import { applyHeaders, isUnder, readHostRules, type HostRules } from './lib/output/host-rules.js';
import { DIST, readJson } from './lib/paths.js';

const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();

/** A file as it is, or the 404 page */
const fileAt = (pathname: string): Response => {
  const path = decodeURIComponent(pathname).replace(/\/+$/, '');
  if (path.includes('..')) return new Response('Bad request', { status: 400 });
  for (const file of [`${DIST}${path}`, `${DIST}${path}.html`, `${DIST}${path}/index.html`])
    if (isFile(file)) return new Response(Bun.file(file));
  return new Response(Bun.file(`${DIST}/404.html`), { status: 404 });
};

export const serveSite = (port: number): ReturnType<typeof Bun.serve> => {
  // A build that ran meanwhile has other rules
  let read = 0;
  let rules: HostRules = { headers: [], redirects: {} };
  let excluded: string[] = [];
  const refresh = (): void => {
    if (!existsSync(`${DIST}/_routes.json`)) return;
    const { mtimeMs } = statSync(`${DIST}/_routes.json`);
    if (mtimeMs === read) return;
    read = mtimeMs;
    rules = readHostRules(readFileSync(`${DIST}/_headers`, 'utf8'), readFileSync(`${DIST}/_redirects`, 'utf8'));
    excluded = readJson<{ exclude: string[] }>(`${DIST}/_routes.json`).exclude;
  };
  const respond = async (request: Request): Promise<Response> => {
    const { pathname, search } = new URL(request.url);
    if (!excluded.some((pattern) => isUnder(pathname, pattern))) {
      return answer(
        {
          request,
          // Without the rules of the two files, as the host leaves them out here
          next: () => Promise.resolve(fileAt(pathname)),
          env: {
            ASSETS: {
              fetch: (input) => Promise.resolve(fileAt(new URL(input instanceof Request ? input.url : input).pathname)),
            },
          },
        },
        rules,
      );
    }
    const moved = rules.redirects[pathname];
    if (moved && moved.status !== 200)
      return new Response(null, { status: moved.status, headers: { Location: `${moved.to}${search}` } });
    const found = fileAt(moved?.to ?? pathname);
    applyHeaders(found.headers, pathname, rules.headers);
    return found;
  };
  return Bun.serve({
    port,
    hostname: '127.0.0.1',
    fetch: async (request) => {
      refresh();
      const found = await respond(request);
      // Text is sent compressed, as a host sends it, so that a measure of the site is one of what a visitor gets
      const type = found.headers.get('content-type') ?? '';
      if (!/text|javascript|json|xml|svg|manifest/.test(type) || found.body === null) return found;
      if (!/\bgzip\b/.test(request.headers.get('accept-encoding') ?? '')) return found;
      const headers = new Headers(found.headers);
      headers.set('Content-Encoding', 'gzip');
      headers.delete('Content-Length');
      return new Response(Bun.gzipSync(await found.bytes()), { status: found.status, headers });
    },
  });
};

if (import.meta.main) {
  const at = process.argv.indexOf('--port');
  const server = serveSite(at === -1 ? 4321 : Number(process.argv[at + 1]));
  console.log(`The built site is at http://localhost:${server.port}`);
}

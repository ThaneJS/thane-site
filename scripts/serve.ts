/**
 * Serves `dist/` as the host will: the files, with the rules of `_headers` and `_redirects`.
 *
 *   bun run serve [--port 4321]
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { applyHeaders, readHostRules, type HostRules } from './lib/output/host-rules.js';
import { DIST } from './lib/paths.js';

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
  const refresh = (): void => {
    if (!existsSync(`${DIST}/_redirects`)) return;
    const { mtimeMs } = statSync(`${DIST}/_redirects`);
    if (mtimeMs === read) return;
    read = mtimeMs;
    rules = readHostRules(readFileSync(`${DIST}/_headers`, 'utf8'), readFileSync(`${DIST}/_redirects`, 'utf8'));
  };
  const respond = (request: Request): Response => {
    const { pathname, search } = new URL(request.url);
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
      const found = respond(request);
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

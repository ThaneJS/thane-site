/**
 * Serves `dist/` as the host will: the files, with the rules of `_headers` and `_redirects`.
 *
 *   bun run serve [--port 4321]
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { site } from '../site.config.js';
import { applyHeaders, readHostRules, type HostRules } from './after-build/host-rules.js';
import { DIST } from '../src/build/paths.js';

const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();

/** A file as it is, or the 404 page */
const fileAt = (pathname: string): Response => {
  const path = decodeURIComponent(pathname).replace(/\/+$/, '');
  if (path.includes('..')) return new Response('Bad request', { status: 400 });
  for (const file of [`${DIST}${path}`, `${DIST}${path}.html`, `${DIST}${path}/index.html`])
    if (isFile(file)) return new Response(Bun.file(file));
  return new Response(Bun.file(`${DIST}/404.html`), { status: 404 });
};

export interface ServeOptions {
  /** The address the pages name as their own, in the place of the site's */
  address?: () => string;
  /** Is told of each request, its answer and the size of that */
  told?: (request: Request, answer: Response, bytes: number) => void;
}

export const serveSite = (port: number, { address, told }: ServeOptions = {}): ReturnType<typeof Bun.serve> => {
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
    // Bun's own page for an error shows the code around it
    development: false,
    fetch: async (request) => {
      refresh();
      const found = respond(request);
      // Text is sent compressed, as a host sends it, so that a measure of the site is one of what a visitor gets
      const type = found.headers.get('content-type') ?? '';
      const path = `${DIST}${decodeURIComponent(new URL(request.url).pathname)}`;
      if (!/text|javascript|json|xml|svg|manifest/.test(type) || found.body === null) {
        told?.(request, found, isFile(path) ? statSync(path).size : 0);
        return found;
      }
      const own = address?.();
      const text = own ? Buffer.from((await found.text()).replaceAll(site.url, own)) : await found.bytes();
      const headers = new Headers(found.headers);
      headers.delete('Content-Length');
      const zipped = /\bgzip\b/.test(request.headers.get('accept-encoding') ?? '');
      if (zipped) headers.set('Content-Encoding', 'gzip');
      const answer = new Response(zipped ? Bun.gzipSync(text) : text, { status: found.status, headers });
      told?.(request, answer, text.length);
      return answer;
    },
  });
};

if (import.meta.main) {
  const at = process.argv.indexOf('--port');
  const server = serveSite(at === -1 ? 4321 : Number(process.argv[at + 1]));
  console.log(`The built site is at http://localhost:${server.port}`);
}

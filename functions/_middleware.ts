/**
 * On the host: a reader that asks for `text/markdown` gets a page's Markdown at the page's own address. Everything else
 * is a file of `dist/`.
 *
 * The host leaves out `_headers` and `_redirects` for what passes through here, so both are applied here, from
 * `_host.json`. `scripts/serve.ts` runs this same function on your machine.
 */
import { applyHeaders, type HostRules } from '../scripts/lib/output/host-rules.js';
import { markdownOf, wantsMarkdown } from '../scripts/lib/output/negotiate.js';

export interface Context {
  request: Request;
  next: () => Promise<Response>;
  env: { ASSETS: { fetch: (input: URL | Request) => Promise<Response> } };
}

/** They are of one deployment, as this function is, so they are read once */
let loading: Promise<HostRules> | undefined;
const loadRules = async (env: Context['env'], url: URL): Promise<HostRules> => {
  const file = await env.ASSETS.fetch(new URL('/_host.json', url));
  if (!file.ok) throw new Error(`_host.json: ${file.status}`);
  return (await file.json()) as HostRules;
};

export const answer = async ({ request, next, env }: Context, rules: HostRules): Promise<Response> => {
  const url = new URL(request.url);
  const moved = rules.redirects[url.pathname];
  if (moved && moved.status !== 200)
    return new Response(null, { status: moved.status, headers: { Location: `${moved.to}${url.search}` } });

  const twin = markdownOf(url.pathname);
  const reads = request.method === 'GET' || request.method === 'HEAD';
  const markdown =
    twin && reads && wantsMarkdown(request.headers.get('accept'))
      ? await env.ASSETS.fetch(new URL(twin, url))
      : undefined;
  const found = markdown?.ok ? markdown : moved ? await env.ASSETS.fetch(new URL(moved.to, url)) : await next();

  const headers = new Headers(found.headers);
  applyHeaders(headers, url.pathname, rules.headers);
  if (found === markdown) headers.set('Content-Type', 'text/markdown; charset=utf-8');
  // A cache keeps the page and its Markdown apart
  if (twin && reads) headers.set('Vary', 'Accept');
  return new Response(found.body, { status: found.status, statusText: found.statusText, headers });
};

export const onRequest = async (context: Context): Promise<Response> => {
  loading ??= loadRules(context.env, new URL(context.request.url)).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return answer(context, await loading);
};

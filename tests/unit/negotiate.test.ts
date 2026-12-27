import { expect, test } from 'bun:test';
import { readHostRules } from '../../scripts/lib/output/host-rules.js';
import { markdownOf, wantsMarkdown } from '../../scripts/lib/output/negotiate.js';
import { answer, onRequest } from '../../functions/_middleware.js';

test('a browser gets HTML, and an agent that prefers Markdown gets that', () => {
  expect(wantsMarkdown(null)).toBe(false);
  expect(wantsMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false);
  expect(wantsMarkdown('text/markdown')).toBe(true);
  expect(wantsMarkdown('text/markdown, text/html')).toBe(true);
  expect(wantsMarkdown('text/markdown;q=0.5, text/html')).toBe(false);
  expect(wantsMarkdown('text/markdown;q=0, */*')).toBe(false);
});

test('the Markdown of an address', () => {
  expect(markdownOf('/')).toBe('/index.md');
  expect(markdownOf('/docs/guide/signals/')).toBe('/docs/guide/signals.md');
  expect(markdownOf('/api.json')).toBeUndefined();
});

const RULES = readHostRules(
  `/*
  Content-Security-Policy: default-src 'self'
  X-Content-Type-Options: nosniff

# A comment
/embed
  ! Content-Security-Policy
  Content-Security-Policy: frame-ancestors *
`,
  '/tutorial /learn 301\n/AGENTS.md /agents-guide.md 200\n',
);

const ask = (path: string, accept: string, files: Record<string, string>): Promise<Response> =>
  answer(
    {
      request: new Request(`https://site.invalid${path}`, { headers: { accept } }),
      next: () => Promise.resolve(new Response('<html>', { headers: { 'Content-Type': 'text/html' } })),
      env: {
        ASSETS: {
          fetch: (input) => {
            const text = files[new URL(input instanceof Request ? input.url : input).pathname];
            return Promise.resolve(new Response(text ?? 'none', { status: text ? 200 : 404 }));
          },
        },
      },
    },
    RULES,
  );

test('the host answers with the Markdown of a page, and with the page where there is none', async () => {
  const files = { '/docs/guide/signals.md': '# Signals' };
  const markdown = await ask('/docs/guide/signals', 'text/markdown', files);
  expect(await markdown.text()).toBe('# Signals');
  expect(markdown.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
  expect(markdown.headers.get('Vary')).toBe('Accept');
  const page = await ask('/playground', 'text/markdown', files);
  expect(await page.text()).toBe('<html>');
  expect(page.headers.get('Vary')).toBe('Accept');
});

test('what passes through the function has the headers of its address', async () => {
  const page = await ask('/docs', 'text/html', {});
  expect(page.headers.get('Content-Security-Policy')).toBe("default-src 'self'");
  expect(page.headers.get('X-Content-Type-Options')).toBe('nosniff');
  const embed = await ask('/embed?example=counter', 'text/html', {});
  expect(embed.headers.get('Content-Security-Policy')).toBe('frame-ancestors *');
});

test('an old address leads to the new one, and one address answers with another file', async () => {
  const moved = await ask('/tutorial?pm=npm', 'text/html', {});
  expect([moved.status, moved.headers.get('Location')]).toEqual([301, '/learn?pm=npm']);
  const guide = await ask('/AGENTS.md', '*/*', { '/agents-guide.md': 'the guide' });
  expect([guide.status, await guide.text()]).toEqual([200, 'the guide']);
});

test('the function reads its rules from the build, and says so when they are not there', async () => {
  const context = (status: number) => ({
    request: new Request('https://site.invalid/docs'),
    next: () => Promise.resolve(new Response('<html>')),
    env: { ASSETS: { fetch: () => Promise.resolve(new Response(JSON.stringify(RULES), { status })) } },
  });
  expect(onRequest(context(404))).rejects.toThrow('_host.json: 404');
  await Promise.resolve();
  const page = await onRequest(context(200)).catch(() => onRequest(context(200)));
  expect(page.headers.get('X-Content-Type-Options')).toBe('nosniff');
});

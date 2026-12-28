import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { site } from '../../site.config.js';
import { serveSite } from '../../scripts/serve.js';
import { ADDRESS, appOf, freshLink, SHARED } from '../../scripts/share.js';

/** The site as `bun run share` serves it: under an address that is not its own */
const WHATSAPP = 'WhatsApp/2.2587.9 W';
const asked: string[] = [];
let server: ReturnType<typeof serveSite>;
beforeAll(() => {
  server = serveSite(0, {
    address: () => ADDRESS,
    told: (request, answer, bytes) => asked.push(`${new URL(request.url).pathname} ${answer.status} ${bytes > 0}`),
  });
});
afterAll(() => server.stop(true));

const get = (path: string): Promise<Response> =>
  fetch(`http://127.0.0.1:${server.port}${path}`, { headers: { 'User-Agent': WHATSAPP } });

describe('a link that is shared', () => {
  for (const [kind, path] of Object.entries(SHARED)) {
    test(`${kind}, ${path}: its card and its picture are at the address that was shared`, async () => {
      const response = await get(path);
      expect(response.status).toBe(200);
      const html = await response.text();
      const head = html.slice(0, html.indexOf('</head>'));
      const meta = (name: string): string | undefined =>
        new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`).exec(head)?.[1];
      expect(meta('og:title')).toBeTruthy();
      expect(meta('og:description')).toBeTruthy();
      expect(meta('twitter:card')).toBe('summary_large_image');
      // The playground names no address: the example is in the link, and not in the page
      expect(meta('og:url')).toBe(kind === 'Playground' ? undefined : `${ADDRESS}${path}`);
      expect(html).not.toContain(site.url);

      const image = new URL(meta('og:image')!);
      expect(image.origin).toBe(ADDRESS);
      const picture = await get(image.pathname);
      expect([picture.status, picture.headers.get('content-type')]).toEqual([200, 'image/jpeg']);
      const bytes = new Uint8Array(await picture.arrayBuffer());
      expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
      // Some apps show no larger one
      expect(bytes.length).toBeLessThan(300_000);
      expect(asked).toContain(`${image.pathname} 200 true`);
    });
  }

  test('a link is new after each build, and opens the same page', async () => {
    expect(freshLink('/learn', 1_000)).toBe('https://share.thanejs.dev/learn?v=1');
    expect(freshLink('/playground?example=counter', 36_000)).toBe(
      'https://share.thanejs.dev/playground?example=counter&v=10',
    );
    const [plain, fresh] = await Promise.all(['/learn', '/learn?v=1'].map(async (path) => (await get(path)).text()));
    expect(fresh).toBe(plain!);
  });

  test('who asked', () => {
    expect(appOf(WHATSAPP)).toBe('WhatsApp');
    expect(appOf('facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)')).toBe('Facebook');
    expect(appOf('Mozilla/5.0 (Macintosh) Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0')).toBe(
      'iMessage',
    );
    expect(appOf('Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)')).toBe('Slack');
    expect(appOf('SomethingBot/3.1')).toBe('SomethingBot/3.1');
    expect(appOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/159.0.0.0 Safari/537.36')).toBeUndefined();
  });
});

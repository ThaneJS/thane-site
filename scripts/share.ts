/**
 * Puts the built site at `https://share.thanejs.dev` for as long as this runs, to share a link in WhatsApp, Slack or
 * LinkedIn and see the card that others will see:
 *
 *   bun run build      what is shared is `dist/`
 *   bun run share      Ctrl+C ends it
 *
 * The apps fetch a page from the internet, so `localhost` shows them nothing. Cloudflare Tunnel brings what they ask for
 * to this computer, under a name of the site's own domain: the free addresses that need no account were too slow for
 * the apps, did not open, or gave them a warning in the place of the page when they were tried. The pages name that address as their own in `og:url`,
 * `og:image` and everywhere else: Facebook goes to the address a page names, and the site's own may not be there yet.
 */
import { Resolver } from 'node:dns/promises';
import { existsSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { site } from '../site.config.js';
import { DIST } from '../src/build/paths.js';
import { serveSite } from './serve.js';

const DOMAIN = new URL(site.url).host;
const HOST = `share.${DOMAIN}`;
export const ADDRESS = `https://${HOST}`;
/** What the tunnel is called in the Cloudflare account. The first run makes it */
const TUNNEL = 'thanejs-share';

/** A page with each kind of card */
export const SHARED: Record<string, string> = {
  'Home': '/',
  'Guide': '/docs/guide/signals',
  'API': '/docs/reference/when',
  'Error code': '/errors/thane417',
  'Example': '/examples/snippets/counter',
  'Comparison': '/compare/react',
  'Benchmark': '/benchmarks/js-framework-benchmark',
  'Tutorial': '/learn',
  'Blog': '/blog/a-page-for-every-error',
  'Playground': '/playground?example=counter',
};

/** Who asks, by what each app calls itself. The first that fits: iMessage names Facebook and X as well */
const APPS: [app: string, called: RegExp][] = [
  ['iMessage', /facebookexternalhit.*Twitterbot/i],
  ['Facebook', /facebookexternalhit|facebot|meta-external/i],
  ['WhatsApp', /^WhatsApp\//i],
  ['X', /Twitterbot/i],
  ['LinkedIn', /LinkedInBot/i],
  ['Slack', /Slack/i],
  ['Discord', /Discordbot/i],
  ['Telegram', /TelegramBot/i],
  ['Teams', /SkypeUriPreview|Teams/i],
  ['Reddit', /redditbot/i],
  ['Bluesky', /Bluesky/i],
  ['Mastodon', /Mastodon/i],
];
/** The app that asks for a card, or nothing for a person's browser */
export const appOf = (agent: string): string | undefined =>
  APPS.find(([, called]) => called.test(agent))?.[0] ??
  (/bot|crawl|preview|fetch/i.test(agent) ? agent.slice(0, 40) : undefined);

/**
 * A link that no app has seen before: an app keeps the card of an address for days, and the next build may have
 * another one
 */
export const freshLink = (path: string, build: number): string =>
  `${ADDRESS}${path}${path.includes('?') ? '&' : '?'}v=${Math.round(build / 1000).toString(36)}`;

/**
 * Whether the domain's own name servers know the address. Any other server, and Windows, would remember for half an
 * hour that it was not there yet, and so would a resolver that is asked twice.
 */
const isKnown = async (servers: string[]): Promise<boolean> => {
  const resolver = new Resolver();
  resolver.setServers(servers);
  return resolver.resolve4(HOST).then(
    () => true,
    () => false,
  );
};

/** Where cloudflared is. A terminal that was open when it was installed does not know its folder yet */
const findProgram = (): string => {
  const usual = ['ProgramFiles(x86)', 'ProgramFiles'].map((name) => `${process.env[name]}/cloudflared/cloudflared.exe`);
  const program = Bun.which('cloudflared') ?? usual.find((one) => existsSync(one));
  if (program) return program;
  throw new Error(
    "Cloudflare's tunnel program is missing. On Windows `winget install Cloudflare.cloudflared` installs it, on macOS " +
      '`brew install cloudflared`.',
  );
};

/** Runs one of cloudflared's commands to its end, and gives what it prints */
const ask = async (program: string, ...args: string[]): Promise<string> => {
  const asked = Bun.spawn([program, 'tunnel', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
  const [out, said, code] = await Promise.all([
    new Response(asked.stdout).text(),
    new Response(asked.stderr).text(),
    asked.exited,
  ]);
  if (code !== 0) throw new Error(`cloudflared tunnel ${args.join(' ')} failed:\n${said.trim() || out.trim()}`);
  return out;
};

/**
 * Makes the tunnel and the DNS record of its address, unless they are there. Each has a command of its own: the one
 * that does everything (`tunnel --name --hostname`) stops after the first step in cloudflared 2026.12.2.
 */
const prepare = async (program: string): Promise<void> => {
  const folder = `${homedir()}/.cloudflared`;
  if (!existsSync(process.env['TUNNEL_ORIGIN_CERT'] ?? `${folder}/cert.pem`)) {
    console.log(`Cloudflare opens in the browser, this once: choose ${DOMAIN}, and Authorize.`);
    const login = Bun.spawn([program, 'tunnel', 'login'], { stdio: ['ignore', 'inherit', 'inherit'] });
    if ((await login.exited) !== 0) throw new Error('Cloudflare did not let this computer in.');
  }
  const tunnels = JSON.parse(await ask(program, 'list', '--name', TUNNEL, '--output', 'json')) as
    { id: string }[] | null;
  if (!tunnels?.[0]) await ask(program, 'create', '--output', 'json', TUNNEL);
  else if (!existsSync(`${folder}/${tunnels[0].id}.json`)) {
    throw new Error(
      `Another computer made the tunnel ${TUNNEL}, and only that one can use it. To make it on this one, first run ` +
        `\`cloudflared tunnel delete ${TUNNEL}\`.`,
    );
  }
  // A record of a tunnel that was deleted is still there
  await ask(program, 'route', 'dns', '--overwrite-dns', TUNNEL, HOST);
};

const share = async (): Promise<void> => {
  if (!existsSync(`${DIST}/index.html`)) throw new Error('There is no built site yet: `bun run build` makes it.');
  const program = findProgram();
  console.log(`Opening ${ADDRESS} …`);
  await prepare(program);
  let arrived = false;
  let open = false;
  const server = serveSite(0, {
    address: () => ADDRESS,
    told: (request, answer, bytes) => {
      arrived = true;
      const app = appOf(request.headers.get('user-agent') ?? '');
      const { pathname, search } = new URL(request.url);
      if (app && open) {
        const size = pathname.startsWith('/og/') ? `, ${Math.round(bytes / 1000)} KB` : '';
        console.log(`  ${app.padEnd(10)} ${answer.status}  ${pathname}${search}${size}`);
      }
    },
  });

  const to = `http://127.0.0.1:${server.port}`;
  const tunnel = Bun.spawn([program, 'tunnel', '--no-autoupdate', 'run', '--url', to, TUNNEL], {
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  const end = (): void => {
    tunnel.kill();
    process.exit(0);
  };
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, end);

  let said = '';
  void (async () => {
    const decoder = new TextDecoder();
    // The program goes on talking, and stops when nobody listens
    for await (const chunk of tunnel.stderr) if (!open) said += decoder.decode(chunk, { stream: true });
  })();
  const until = async (ready: () => boolean | Promise<boolean>): Promise<void> => {
    for (const from = performance.now(); !(await ready()); await Bun.sleep(500)) {
      if (tunnel.exitCode !== null || performance.now() - from > 60_000) {
        tunnel.kill();
        const lines = said.trim().split('\n');
        const errors = lines.filter((line) => line.includes(' ERR '));
        throw new Error(`${ADDRESS} did not open:\n${(errors.length ? errors : lines).slice(-6).join('\n')}`);
      }
    }
  };
  await until(() => said.includes('Registered tunnel connection'));
  const resolver = new Resolver();
  const [names = ''] = await resolver.resolveNs(DOMAIN);
  const servers = await resolver.resolve4(names);
  await until(() => isKnown(servers));
  await until(async () => (await fetch(ADDRESS).catch(() => undefined))?.ok === true && arrived);
  open = true;

  const { mtime } = statSync(`${DIST}/index.html`);
  const made = mtime.toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' });
  console.log(`
The site as it was built on ${made} is at ${ADDRESS}
Anyone with the address can open it until you press Ctrl+C.

Share one of these, for example in a chat with yourself:

${Object.entries(SHARED)
  .map(([kind, path]) => `  ${kind.padEnd(11)} ${freshLink(path, mtime.getTime())}`)
  .join('\n')}

These show the card without a post:

  Facebook    https://developers.facebook.com/tools/debug/
  LinkedIn    https://www.linkedin.com/post-inspector/

What the apps ask for:
`);
  await tunnel.exited;
  throw new Error('The tunnel has closed.');
};

if (import.meta.main) {
  await share().catch((error: Error) => {
    console.error(error.message);
    process.exit(1);
  });
}

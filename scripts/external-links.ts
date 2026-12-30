/**
 * Follows every link that leaves the built site, and says which ones lead nowhere. Runs once a week, as other sites
 * change on their own: `bun run links`, after a build.
 */
import { readFileSync } from 'node:fs';
import { site } from '../site.config.js';
import { DIST } from '../src/build/paths.js';

const pages = new Map<string, string>();
for (const file of new Bun.Glob('**/*.html').scanSync(DIST)) {
  for (const [, href = ''] of readFileSync(`${DIST}/${file}`, 'utf8').matchAll(/<a\s[^>]*href="(https:\/\/[^"#]+)/g)) {
    const url = href.replaceAll('&amp;', '&');
    if (!url.startsWith(site.url) && !pages.has(url)) pages.set(url, file);
  }
}
// The files of one repository are asked for once each page, and "Edit on GitHub" is about our own files
const ours = /^https:\/\/github\.com\/[^/]+\/(?:thane|thane-site)\/(?:blob|edit|tree|issues\/new)/i;
// `example.com` stands for the address of a reader
const links = [...pages].filter(
  ([url]) => !ours.test(url) && !/^https:\/\/(?:[\w.-]+\.)?example\.(?:com|org|net)\b/.test(url),
);

/** Statuses that a site gives to a program and not to a reader */
const REFUSED = new Set([401, 403, 405, 429, 999]);
const ask = async (url: string): Promise<string | undefined> => {
  for (let attempt = 1; ; attempt++) {
    try {
      const { status } = await fetch(url, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; link check)', 'accept': 'text/html,*/*' },
        signal: AbortSignal.timeout(20_000),
      });
      if (status < 400 || REFUSED.has(status)) return undefined;
      if (attempt === 2) return String(status);
    } catch (error) {
      if (attempt === 2) return error instanceof Error ? error.message : String(error);
    }
  }
};

const broken: string[] = [];
const queue = [...links];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [url, file] = next;
      const wrong = await ask(url);
      if (wrong) broken.push(`${url} (${wrong}), on ${file}`);
    }
  }),
);
for (const one of broken.sort()) console.error(`✗ ${one}`);
console.log(`${links.length} links to other sites, ${broken.length} broken`);
process.exit(broken.length > 0 ? 1 : 0);

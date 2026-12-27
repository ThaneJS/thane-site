/** The rules a static host reads: `_headers` and `_redirects`, in the form that Cloudflare Pages and Netlify share */
import { readFileSync, readdirSync } from 'node:fs';
import { site } from '../../../site.config.js';
import type { Page } from '../content.js';
import { SITE, readJson } from '../paths.js';

/** The hashes of the inline scripts in the pages of the site, or in those of the framed examples */
const inlineScripts = (folder: string, framed: boolean): string => {
  const hashes = new Set<string>();
  for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' })) {
    if (!name.endsWith('.html') || /^_content[\\/]/.test(name) || /^(x|apps)[\\/]/.test(name) !== framed) continue;
    for (const [, attributes = '', text = ''] of readFileSync(`${folder}/${name}`, 'utf8').matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/g,
    )) {
      if (/\bsrc=|application\/(?:ld\+)?json/.test(attributes)) continue;
      hashes.add(`'sha256-${new Bun.CryptoHasher('sha256').update(text).digest('base64')}'`);
    }
  }
  return [...hashes].sort().join(' ');
};

/** The policy: scripts are the site's own files, and the few inline ones are named by their hashes */
export const contentPolicy = (folder: string): string =>
  [
    "default-src 'self'",
    // The compiler of the playground is WebAssembly
    `script-src 'self' 'wasm-unsafe-eval' ${inlineScripts(folder, false)}`,
    // Styles are written into each page, and a chart gives each mark its place in a style attribute
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    // An example has a `data:` address in the place of a server
    "connect-src 'self' data:",
    "worker-src 'self' blob:",
    `frame-src 'self' ${site.previewOrigin}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; ');

/** Of an example in a frame: what it loads is its own, and only the site shows it */
const framedPolicy = (folder: string): string =>
  [
    "default-src 'self' data: blob:",
    `script-src 'self' ${inlineScripts(folder, true)}`,
    "style-src 'self' 'unsafe-inline'",
    "object-src 'none'",
    "frame-ancestors 'self'",
  ].join('; ');

export const headersFile = (folder: string): string => {
  const policy = contentPolicy(folder);
  return `/*
  Content-Security-Policy: ${policy}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cache-Control: public, max-age=0, must-revalidate

# An example may be shown on any site
/embed
  ! Content-Security-Policy
  Content-Security-Policy: ${policy.replace("frame-ancestors 'self'", 'frame-ancestors *')}

# The examples that have an address of their own
${['/x/*', '/apps/*']
  .map(
    (path) => `${path}
  ! Content-Security-Policy
  Content-Security-Policy: ${framedPolicy(folder)}`,
  )
  .join('\n')}

# A visitor's code runs here, in a frame without the site's origin: it may ask any server, and loads no script from one
/preview
  ! Content-Security-Policy
  Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline' https:; img-src https: data: blob:; media-src https: data: blob:; font-src 'self' https: data:; connect-src https: data: blob:; form-action 'none'; frame-ancestors 'self' ${site.url}
/fonts/*
  Access-Control-Allow-Origin: *

# The names of these carry a hash of what is in them
/playground/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/playground/files.json
  ! Cache-Control
  Cache-Control: public, max-age=0, must-revalidate
/playground/examples/*
  ! Cache-Control
  Cache-Control: public, max-age=0, must-revalidate
/*.js
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/_x/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/og/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

/*.md
  Content-Type: text/markdown; charset=utf-8
/llms*.txt
  Content-Type: text/plain; charset=utf-8
/data/*
  Access-Control-Allow-Origin: *
/*.json
  Access-Control-Allow-Origin: *
`;
};

/** Addresses that pages have had: each still leads to its page */
export const redirectsFile = (pages: Iterable<Page>): string => {
  const lines = readJson<{ from: string; to: string }[]>(`${SITE}/content/redirects.json`).map(
    ({ from, to }) => `${from} ${to} 301`,
  );
  for (const page of pages) for (const from of page.front.redirectFrom ?? []) lines.push(`${from} ${page.path} 301`);
  lines.push('/AGENTS.md /agents-guide.md 200');
  return `${lines.join('\n')}\n`;
};

/** Which requests ask `functions/_middleware.ts`: those for a page, and not the files a page loads */
export const routesFile = (): string =>
  `${JSON.stringify(
    {
      version: 1,
      include: ['/*'],
      exclude: [
        '_content',
        '_lessons',
        '_search',
        '_x',
        'apps',
        'data',
        'fonts',
        'icons',
        'images',
        'og',
        'playground',
        'x',
      ]
        .map((folder) => `/${folder}/*`)
        .concat(['/brand/*', '/*.js', '/*.css', '/*.json', '/*.xml', '/*.txt', '/*.md', '/*.svg', '/*.ico']),
    },
    null,
    2,
  )}\n`;

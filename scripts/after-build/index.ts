/**
 * What `dist/` needs that Thane's build does not make, as it is of this site alone. `bun run build` runs it last:
 *
 *   - a picture of each page for the preview of a shared link
 *   - the index of the search
 *   - the docs as one text for agents, in two sizes
 *   - the page of an address that is not there, and the headers that the host sends
 */
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { DIST, read, write } from '../../src/build/paths.js';
import { INTRO } from '../../src/build/files.js';
import { PLAYGROUND_EXAMPLE, cardsOf, type Card } from '../../src/build/preview-cards.js';
import { loadSite } from '../../src/build/site.js';
import { headersFile } from './host-files.js';
import { makeImages } from './preview-images.js';
import { searchFiles } from './search-index.js';

let last = performance.now();
const say = (text: string): void => {
  console.log(`[after-build] ${text} (${((performance.now() - last) / 1000).toFixed(1)} s)`);
  last = performance.now();
};

const site = await loadSite();
const pageOf = (path: string): string => `${DIST}${path === '/' ? '' : path}/index.html`;

const { index, texts } = searchFiles(site);
write(`${DIST}/_search/index.json`, JSON.stringify(index));
write(`${DIST}/_search/texts.json`, JSON.stringify(texts));

/** The Markdown of the pages whose address has this form, one after the other */
const together = (form: RegExp): string =>
  [INTRO, ...[...site.pages.keys()].filter((path) => form.test(path)).map((path) => read(`${DIST}${path}.md`))].join(
    '\n',
  );
write(`${DIST}/llms-medium.txt`, together(/^\/docs\/(guide|recipes|reference)\//));
write(`${DIST}/llms-full.txt`, together(/^\/(docs|errors)\//));
say(`The search has ${index.pages.length} pages`);

const cards = cardsOf(site);
const { made, problems } = await makeImages(
  [...cards].map(([path, card]) => ({ card, html: read(pageOf(path === '/playground' ? PLAYGROUND_EXAMPLE : path)) })),
);
say(`${cards.size} preview pictures, ${made} of them new`);

/** The playground is a page of the app: nobody has written its picture into a text */
const showPicture = ({ path, alt }: Card): void => {
  const file = pageOf('/playground');
  const tags = [
    `<meta property="og:image" content="${path}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${alt}">`,
  ];
  const html = readFileSync(file, 'utf8')
    .replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">')
    // An app that goes to the address a page names would lose the example that is in the link
    .replace(/<meta property="og:url"[^>]*>/, '')
    .replace('</head>', () => `${tags.join('')}</head>`);
  writeFileSync(file, html);
};
showPicture(cards.get('/playground')!);

// The host answers an address that nothing has with this page and the status 404: the app shows what is near
copyFileSync(`${DIST}/200.html`, `${DIST}/404.html`);
write(`${DIST}/_headers`, headersFile(DIST));

for (const one of problems) console.error(`✗ ${one}`);
process.exit(problems.length > 0 ? 1 : 0);

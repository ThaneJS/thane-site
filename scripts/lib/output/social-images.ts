/**
 * The link-preview images: one a page, 1200 by 630, made of a card in HTML that a browser takes a picture of. The name
 * of an image has the hash of what is on it, so a changed one has another address, and an image that is there already
 * is taken from the cache.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { chartOf, datasets, statOf } from '../data.js';
import { highlight, languageOfFile } from '../highlight.js';
import { CACHE, DIST, PUBLIC, SITE, escapeHtml, hash, read } from '../paths.js';
import type { BuiltPage, Site } from '../site.js';
import type { SocialImage } from './heads.js';

export interface Card extends SocialImage {
  html: string;
}

const WIDTH = 1200;
const HEIGHT = 630;
/** Some apps show no image that is larger */
const MOST_BYTES = 300_000;
const PAGES_AT_ONCE = 6;

const STYLES = `
* { box-sizing: border-box; margin: 0; }
html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
body { background: var(--bg); color: var(--text); font-family: var(--font); }
main { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; padding: 60px 64px 56px;
  background: radial-gradient(900px 420px at 88% -12%, rgb(0 24 240 / 42%), transparent 70%), var(--bg); }
header { display: flex; align-items: center; gap: 18px; font-size: 34px; font-weight: 750; }
header img { width: 72px; height: 72px; margin: -6px 0; }
header span { margin-left: auto; color: var(--text-muted); font-size: 24px; font-weight: 550; }
.mark { position: absolute; top: 118px; right: 52px; width: 330px; height: 330px; }
.middle { flex: 1; display: flex; flex-direction: column; justify-content: center; min-height: 0; padding: 26px 0; }
h1 { max-width: 1000px; font-size: 84px; font-weight: 800; line-height: 1.04; letter-spacing: -0.022em; word-spacing: 0.06em; text-wrap: balance; }
p { margin-top: 24px; max-width: 960px; color: var(--text-muted); font-size: 29px; line-height: 1.4; }
.small h1 { font-size: 46px; }
.mono { font-family: var(--mono); font-weight: 650; letter-spacing: -0.03em; }
pre { margin: 0; color: var(--code-text); font: 500 21px/1.55 var(--mono); white-space: pre; }
.signature { flex: none; margin-top: 30px; padding: 24px 28px; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); overflow: hidden; }
.signature pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 24px; }
.build { padding: 34px 38px; border: 1px solid color-mix(in srgb, var(--danger) 45%, var(--border)); border-radius: 16px; background: var(--surface); box-shadow: inset 0 5px var(--danger); }
.build .code { color: var(--danger); font: 700 40px var(--mono); }
.build h1 { margin-top: 16px; font-size: 54px; }
.build p { margin-top: 18px; font-size: 27px; }
.beside { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 22px; margin-top: 28px; height: 350px; }
.beside.alone { grid-template-columns: minmax(0, 1fr); }
.pane { position: relative; overflow: hidden; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); }
.pane::after { content: ''; position: absolute; inset: auto 0 0; height: 60px; background: linear-gradient(transparent, var(--surface)); }
.pane > pre { padding: 22px 26px; font-size: 18.5px; }
.pane:has(> .result) { background: #060814; }
.pane:has(> .result)::after { background: linear-gradient(transparent, #060814); }
.pane > .result { padding: 18px 20px; zoom: 1.35; }
.figures { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; margin-top: 38px; }
.figures > div { padding: 24px 28px; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); }
.figures small { display: block; margin-bottom: 14px; color: var(--text-muted); font-size: 23px; }
.figures ul { display: grid; gap: 12px; padding: 0; list-style: none; }
.figures li, .bars li { display: grid; align-items: center; font-size: 27px; }
.figures li { grid-template-columns: 1fr auto; }
.figures b { font-size: 40px; font-variant-numeric: tabular-nums; }
.bars { display: grid; gap: 13px; margin-top: 30px; padding: 0; list-style: none; }
.bars li { grid-template-columns: 250px minmax(0, 1fr); gap: 18px; font-size: 25px; }
.bars i { display: flex; align-items: center; gap: 14px; font-style: normal; font-variant-numeric: tabular-nums; }
.bars i::before { content: ''; width: calc(var(--part) * 78%); height: 24px; border-radius: 0 5px 5px 0; background: var(--chart-other); }
.own { color: var(--text); font-weight: 700; }
li.own i::before { background: #4c63ff; }
.stat { display: flex; align-items: baseline; gap: 24px; margin-top: 40px; }
.stat b { color: var(--brand-text); font-size: 74px; font-weight: 800; letter-spacing: -0.03em; }
.stat span { max-width: 780px; color: var(--text-muted); font-size: 27px; line-height: 1.35; }
`;

const frame = (label: string, middle: string, size = ''): string =>
  `<main class="${size}"><header><img src="logo" alt="">Thane<span>${escapeHtml(label)}</span></header><div class="middle">${middle}</div></main>`;
const title = (text: string, more = ''): string => `<h1 data-fit${more}>${escapeHtml(text)}</h1>`;

/** The first figure of a chart, and its bars: Thane's in the brand's colour */
const chartCard = (id: string, label: string, heading: string): string => {
  const chart = chartOf(id);
  const rows = chart.panels[0]!.rows;
  const shown = rows
    .filter((row, at) => row.name === 'Thane' || (chart.shown ? chart.shown.includes(row.name) : at < 7))
    .slice(0, 7);
  const most = Math.max(...shown.map(({ value }) => value));
  const text = (value: number): string =>
    `${chart.prefix ?? ''}${value.toLocaleString('en-GB', { minimumFractionDigits: chart.decimals, maximumFractionDigits: chart.decimals })}`;
  const unit = chart.prefix ? '' : ` (${chart.unit})`;
  // The chart's own page has its title as the heading already
  const about =
    chart.title === heading
      ? chart.measured
      : `${chart.title}${chart.panels.length > 1 ? `: ${chart.panels[0]!.title}` : ''}${unit}`;
  return frame(
    label,
    `${title(heading)}<p style="margin-top:14px;font-size:24px">${escapeHtml(about)}</p><ul class="bars">${shown
      .map(
        (row) =>
          `<li${row.name === 'Thane' ? ' class="own"' : ''} style="--part:${(row.value / most).toFixed(4)}">${escapeHtml(row.name)}<i>${text(row.value)}</i></li>`,
      )
      .join('')}</ul>`,
    'small',
  );
};

const FRAMEWORK_RECORDS: Record<string, string> = {
  '/compare/react': 'react',
  '/compare/vue': 'vue',
  '/compare/svelte': 'svelte',
  '/compare/solid': 'solid',
  '/compare/angular': 'angular',
  '/compare/ripple': 'ripple',
};
/** Two frameworks and two figures of the public benchmark */
const comparisonCard = (heading: string, other: string): string => {
  const { records } = datasets.get('js-framework-benchmark')!;
  const of = (measure: string, subject: string) => {
    const found = records.find((one) => one.id === `${measure}.${subject}`);
    if (!found) throw new Error(`The card of ${heading} needs the record ${measure}.${subject}`);
    return found;
  };
  const figures = (measure: string, name: string, decimals: number, unit: string): string =>
    `<div><small>${name}</small><ul>${[of(measure, 'thane'), of(measure, other)]
      .map(
        (one, at) =>
          `<li${at === 0 ? ' class="own"' : ''}>${escapeHtml(one.subject)}<b>${one.value.toFixed(decimals)}${unit}</b></li>`,
      )
      .join('')}</ul></div>`;
  return frame(
    'Compared',
    `${title(heading)}<div class="figures">${figures('score', 'Time, against the fastest entry', 2, '×')}${figures('size', 'Download of the same app', 1, ' KB')}</div>`,
    'small',
  );
};

/** An example's code beside what it shows, which the opened page has kept */
const exampleCard = async (heading: string, label: string, file: string, code: string): Promise<string> =>
  frame(
    label,
    `${title(heading)}<div class="beside"><div class="pane"><pre>${await highlight(
      code
        .split('\n')
        .filter((line) => !line.startsWith('import '))
        .join('\n')
        .replace(/^\n+/, '')
        .split('\n')
        .slice(0, 14)
        .join('\n'),
      languageOfFile(file),
    )}</pre></div><div class="pane"><div class="result" data-result></div></div></div>`,
    'small',
  );

const cardOf = async ({ data, page }: BuiltPage, loaded: Site): Promise<string> => {
  const label = data.crumbs.at(-1)?.title ?? data.kindLabel ?? '';
  const heading = data.heading ?? data.title;
  if (data.path === '/') {
    const top = statOf('size');
    return frame(
      'The TypeScript UI framework',
      `<img class="mark" src="logo" alt=""><h1 style="font-size:104px;max-width:700px">If it builds, it updates.</h1><div class="stat"><b>${top.prefix}${top.value.toFixed(top.decimals)}${top.suffix}</b><span>${escapeHtml(top.sentence)}</span></div>`,
    );
  }
  const error = loaded.errors.find((one) => one.path === data.path);
  if (error)
    return frame(
      error.severity === 'warning' ? 'Warning' : 'Error code',
      `<div class="build"><div class="code">✗ ${error.code}</div>${title(error.title.replace(/^[a-z]/, (first) => first.toUpperCase()))}<p>${escapeHtml(error.description)}</p></div>`,
      'small',
    );
  const entry = loaded.api.find((one) => one.path === data.path);
  if (entry)
    return frame(
      'API reference',
      `${title(entry.name, ' class="mono"')}<p>${escapeHtml(data.description)}</p><div class="signature"><pre>${await highlight(entry.signature.split('\n').slice(0, 4).join('\n'), 'ts')}</pre></div>`,
    );
  const other = FRAMEWORK_RECORDS[data.path];
  if (other) return comparisonCard(heading, other);
  const chart = data.kind === 'benchmark' ? /^::chart ([\w-]+)/m.exec(page.body)?.[1] : undefined;
  if (chart) return chartCard(chart, label, data.title.replace(/^Chart: /, ''));
  const example = data.path.startsWith('/examples/snippets/')
    ? loaded.examples.get(data.path.slice('/examples/snippets/'.length))
    : undefined;
  if (example) {
    const side = example.meta.kind === 'compare' ? example.sides[0]! : example.sides.at(-1)!;
    const [file, code] = Object.entries(side.files)[0]!;
    return exampleCard(data.title.replace(/^Example: /, ''), 'Example', file, code);
  }
  if (data.kind === 'post')
    return frame(
      'Blog',
      `${title(heading)}<p>${escapeHtml([data.date && new Date(data.date).toLocaleDateString('en-GB', { dateStyle: 'long' }), data.author].filter(Boolean).join(', '))}</p>`,
    );
  return frame(label, `${title(heading)}<p>${escapeHtml(data.description)}</p>`);
};

const outer = (): string => {
  const font = (name: string): string =>
    `url(data:font/woff2;base64,${readFileSync(`${PUBLIC}/fonts/${name}.woff2`).toString('base64')})`;
  const logo = `data:image/svg+xml;base64,${readFileSync(`${SITE}/src/static/logo.svg`).toString('base64')}`;
  return `<!doctype html><html lang="en" data-theme="dark"><meta charset="utf-8"><style>
@font-face { font-family: 'Archivo'; src: ${font('archivo')}; font-weight: 100 900; }
@font-face { font-family: 'Geist Mono'; src: ${font('geist-mono')}; font-weight: 100 900; }
${read(`${SITE}/src/styles/1-tokens.css`).replace(/@font-face\s*\{[^}]*\}/g, '')}
${read(`${SITE}/src/styles/4-code.css`)}
${STYLES}</style><body data-logo="${logo}"></body></html>`;
};

const around = (): string =>
  hash(
    STYLES,
    read(`${SITE}/src/styles/1-tokens.css`),
    read(`${SITE}/src/styles/4-code.css`),
    read(`${SITE}/src/styles/example.css`),
    read(`${SITE}/src/static/logo.svg`),
    'v3',
  );

/** The page whose example is on the playground's card */
export const PLAYGROUND_EXAMPLE = '/examples/snippets/counter';

/** The playground is a page of the app and not one of the content, and people share it: its card has an example too */
const playgroundCard = async (loaded: Site, same: string): Promise<Card> => {
  const example = loaded.examples.get(PLAYGROUND_EXAMPLE.slice('/examples/snippets/'.length))!;
  const [file, code] = Object.entries(example.sides.at(-1)!.files)[0]!;
  const heading = 'Write a component in the browser';
  const html = await exampleCard(heading, 'Playground', file, code);
  return {
    html,
    path: `/og/playground-${hash(same, html, example.key).slice(0, 10)}.jpg`,
    alt: `${heading}, in the Thane playground`,
  };
};

/** The card of each page, with the address of its image */
export const cardsOf = async (built: BuiltPage[], loaded: Site): Promise<Map<string, Card>> => {
  const same = around();
  const cards = new Map(
    await Promise.all(
      built.map(async (one): Promise<[string, Card]> => {
        const { path } = one.data;
        const html = await cardOf(one, loaded);
        const id = path.startsWith('/examples/snippets/') ? path.slice('/examples/snippets/'.length) : '';
        const key = hash(same, html, loaded.examples.get(id)?.key ?? '').slice(0, 10);
        return [
          path,
          {
            html,
            path: `/og${path === '/' ? '/home' : path}-${key}.jpg`,
            alt: `${one.data.title}. ${one.data.description}`.slice(0, 400),
          },
        ];
      }),
    ),
  );
  return cards.set('/playground', await playgroundCard(loaded, same));
};

/** What the example of a page showed when the page was opened */
const resultOf = (html: string): string => /<template data-first-state="">([\s\S]*?)<\/template>/.exec(html)?.[1] ?? '';

const start = async (): Promise<Browser> => {
  try {
    return await chromium.launch({ channel: 'chrome' });
  } catch {
    return chromium.launch();
  }
};

/** Writes the images of these pages, and returns how many had to be made */
export const makeImages = async (
  pages: { path: string; html: string }[],
  cards: Map<string, Card>,
): Promise<{ made: number; problems: string[] }> => {
  const folder = `${CACHE}/og`;
  const problems: string[] = [];
  const target = (card: Card): string => `${DIST}${card.path}`;
  const keptAt = (card: Card): string => `${folder}/${hash(card.path)}.jpg`;
  mkdirSync(folder, { recursive: true });
  const wanted = pages.map(({ path, html }) => ({ html, card: cards.get(path)! }));
  const missing = wanted.filter(({ card }) => !existsSync(keptAt(card)));
  if (missing.length > 0) {
    const browser = await start();
    const page = outer();
    const example = read(`${PUBLIC}/example.css`);
    await Promise.all(
      Array.from({ length: Math.min(PAGES_AT_ONCE, missing.length) }, async (_, share) => {
        const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, colorScheme: 'dark' });
        await tab.setContent(page);
        await tab.evaluate(() =>
          Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('500 20px "Geist Mono"')]),
        );
        for (const { card, html } of missing.filter((_one, at) => at % PAGES_AT_ONCE === share)) {
          await tab.evaluate(
            ({ html, result, css }) => {
              document.body.innerHTML = html;
              for (const image of document.querySelectorAll<HTMLImageElement>('img[src=logo]'))
                image.src = document.body.dataset['logo']!;
              const place = document.querySelector<HTMLElement>('[data-result]');
              if (place && result) {
                const root = place.attachShadow({ mode: 'open' });
                root.innerHTML = result;
                const styles = document.createElement('style');
                styles.textContent = css;
                root.prepend(styles);
              } else if (place) {
                place.closest('.beside')!.classList.add('alone');
                place.closest('.pane')!.remove();
              }
              // The title is as large as leaves room for the rest
              const middle = document.querySelector<HTMLElement>('.middle')!;
              const heading = document.querySelector<HTMLElement>('[data-fit]');
              if (!heading) return;
              let size = Number.parseFloat(getComputedStyle(heading).fontSize);
              while (
                size > 30 &&
                (middle.scrollHeight > middle.clientHeight || heading.scrollWidth > heading.clientWidth)
              )
                heading.style.fontSize = `${(size -= 2)}px`;
            },
            { html: card.html, result: card.html.includes('data-result') ? resultOf(html) : '', css: example },
          );
          await tab.evaluate(() => document.querySelector('img')!.decode());
          await tab.screenshot({ path: keptAt(card), type: 'jpeg', quality: 86 });
        }
      }),
    );
    await browser.close();
  }
  for (const { card } of wanted) {
    const { size } = statSync(keptAt(card));
    if (size > MOST_BYTES)
      problems.push(`${card.path} has ${Math.round(size / 1000)} KB: ${MOST_BYTES / 1000} at most`);
    mkdirSync(dirname(target(card)), { recursive: true });
    copyFileSync(keptAt(card), target(card));
  }
  return { made: missing.length, problems };
};

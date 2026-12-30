/**
 * The cards of the link previews, each as HTML: scripts/after-build/preview-images.ts takes a picture of it. The name of
 * a picture has the hash of what is on it, so a changed one has another address, and a page's text can name it.
 */
import { site } from '../../site.config.js';
import { pieces } from '../app/editor/services/Highlight.js';
import type { Page } from './content.js';
import { chartOf, datasets, statOf } from './data.js';
import { languageOfFile } from './markdown.js';
import { SITE, escapeHtml, hash, read } from './paths.js';
import type { Site } from './site.js';
import { crumbsOf, kindOf } from './texts.js';

export interface Card {
  /** The address of its picture */
  path: string;
  alt: string;
  html: string;
}

const highlight = (code: string, language: string): string =>
  pieces(code, language)
    .map(([text, kind]) => (kind ? `<span class="code-${kind}">${escapeHtml(text)}</span>` : escapeHtml(text)))
    .join('');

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
const exampleCard = (heading: string, label: string, file: string, code: string): string =>
  frame(
    label,
    `${title(heading)}<div class="beside"><div class="pane"><pre>${highlight(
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

const cardOf = (page: Page, loaded: Site): string => {
  const { path, front, body } = page;
  const label = crumbsOf(page).at(-1)?.title ?? '';
  const heading = front.heading ?? front.title;
  if (path === '/') {
    const top = statOf('size');
    return frame(
      'The TypeScript UI framework',
      `<img class="mark" src="logo" alt=""><h1 style="font-size:104px;max-width:700px">If it builds, it updates.</h1><div class="stat"><b>${top.prefix}${top.value.toFixed(top.decimals)}${top.suffix}</b><span>${escapeHtml(top.sentence)}</span></div>`,
    );
  }
  const error = loaded.errors.find((one) => one.path === path);
  if (error)
    return frame(
      error.severity === 'warning' ? 'Warning' : 'Error code',
      `<div class="build"><div class="code">✗ ${error.code}</div>${title(error.title.replace(/^[a-z]/, (first) => first.toUpperCase()))}<p>${escapeHtml(error.description)}</p></div>`,
      'small',
    );
  const entry = loaded.api.find((one) => one.path === path);
  if (entry)
    return frame(
      'API reference',
      `${title(entry.name, ' class="mono"')}<p>${escapeHtml(front.description)}</p><div class="signature"><pre>${highlight(entry.signature.split('\n').slice(0, 4).join('\n'), 'ts')}</pre></div>`,
    );
  const other = FRAMEWORK_RECORDS[path];
  if (other) return comparisonCard(heading, other);
  const chart = kindOf(page) === 'benchmark' ? /^<Chart id="([\w-]+)"/m.exec(body)?.[1] : undefined;
  if (chart) return chartCard(chart, label, front.title.replace(/^Chart: /, ''));
  const example = path.startsWith('/examples/snippets/')
    ? loaded.examples.get(path.slice('/examples/snippets/'.length))
    : undefined;
  if (example) {
    const side = example.meta.kind === 'compare' ? example.sides[0]! : example.sides.at(-1)!;
    const [file, code] = Object.entries(side.files)[0]!;
    return exampleCard(front.title.replace(/^Example: /, ''), 'Example', file, code);
  }
  if (front.kind === 'post')
    return frame(
      'Blog',
      `${title(heading)}<p>${escapeHtml([front.date && new Date(front.date).toLocaleDateString('en-GB', { dateStyle: 'long' }), front.author].filter(Boolean).join(', '))}</p>`,
    );
  return frame(label, `${title(heading)}<p>${escapeHtml(front.description)}</p>`);
};

/** The page whose example is on the playground's card */
export const PLAYGROUND_EXAMPLE = '/examples/snippets/counter';
const SNIPPETS = '/examples/snippets/';

/** What is the same on all of them: a change of it makes each a new picture */
const sameOnAll = (): string =>
  hash(
    ...['src/styles/1-tokens.css', 'src/styles/4-code.css', 'src/styles/example.css', 'public/logo.svg'].map((name) =>
      read(`${SITE}/${name}`),
    ),
    read(`${SITE}/scripts/after-build/preview-images.ts`),
  );

/** The card of each page, and of the playground: people share that too, and it is a page of the app and no text */
export const cardsOf = (loaded: Site): Map<string, Card> => {
  const same = sameOnAll();
  const card = (path: string, html: string, alt: string, example = ''): [string, Card] => {
    const key = hash(same, html, example).slice(0, 10);
    return [path, { html, alt, path: `${site.url}/og${path === '/' ? '/home' : path}-${key}.jpg` }];
  };
  const cards = new Map(
    [...loaded.pages.values()].map((page) => {
      const { path, front } = page;
      const example = path.startsWith(SNIPPETS) ? loaded.examples.get(path.slice(SNIPPETS.length))?.key : '';
      return card(path, cardOf(page, loaded), `${front.title}. ${front.description}`.slice(0, 400), example);
    }),
  );
  const shown = loaded.examples.get(PLAYGROUND_EXAMPLE.slice(SNIPPETS.length));
  if (!shown) return cards;
  const heading = 'Write a component in the browser';
  const [file, code] = Object.entries(shown.sides.at(-1)!.files)[0]!;
  const html = exampleCard(heading, 'Playground', file, code);
  return cards.set(...card('/playground', html, `${heading}, in the Thane playground`, shown.key));
};

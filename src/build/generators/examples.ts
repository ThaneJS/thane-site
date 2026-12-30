/** A page for each example and each chart, so that one can be linked to and shared by itself */
import type { Page } from '../content.js';
import { charts } from '../data.js';
import { SIDE_LABELS } from '../windows.js';
import type { Example } from '../examples.js';
import { site } from '../../../site.config.js';

const KIND_WORDS: Record<string, string> = {
  live: 'It runs beside its code.',
  error: 'The build refuses the first version, and prints what to write instead.',
  change: 'Before and after, both running.',
  compare: 'The same component in Thane and in another framework.',
  static: '',
};

/** The summary, and what kind of example it is where there is room for it */
const describe = (summary: string, kind: string): string =>
  `${summary} ${kind}`.length <= 155 ? `${summary} ${kind}`.trim() : summary;

/** Written in Thane and in React. */
const besides = (sides: Example['sides']): string => {
  const others = sides.map(({ name }) => SIDE_LABELS[name] ?? name).filter((name) => name !== 'Thane');
  return `Written in Thane and in ${others.join(' and ')}.`;
};

const partOf = (paths: string[], titles: ReadonlyMap<string, string>): string =>
  paths.length > 0 ? `It is part of ${paths.map((path) => `[${titles.get(path)}](${path})`).join(', ')}.` : '';

export const examplePages = (
  examples: Example[],
  /** The pages that show each example, and the titles of pages */
  shownOn: ReadonlyMap<string, string[]>,
  titles: ReadonlyMap<string, string>,
): Page[] =>
  examples.map(({ id, meta, sides }) => ({
    path: `/examples/snippets/${id}`,
    section: 'examples',
    front: {
      title: `Example: ${meta.title}`,
      heading: meta.title,
      description: describe(meta.summary, meta.kind === 'compare' ? besides(sides) : (KIND_WORDS[meta.kind] ?? '')),
      kind: 'example',
      layout: 'article',
    },
    body: `<Example id="${id}"${meta.kind === 'static' ? ' codeOnly' : ''} />\n\n${partOf(shownOn.get(id) ?? [], titles)}`,
    edit: `${site.source}/tree/${site.branch}/data/examples/snippets/${id}`,
    file: `data/examples/snippets/${id}/example.json`,
    generated: true,
  }));

export const chartPages = (): Page[] =>
  charts.map((chart) => ({
    path: `/benchmarks/charts/${chart.id}`,
    section: 'benchmarks',
    front: {
      title: `Chart: ${chart.title}`,
      heading: chart.title,
      description: `${chart.measured} From ${chart.run}, read on ${chart.date}.`.slice(0, 154),
      kind: 'benchmark',
      layout: 'article',
      related: [chart.method.split('#')[0]!],
    },
    body: `<Chart id="${chart.id}" />`,
    edit: `${site.source}/edit/${site.branch}/data/figures/charts.json`,
    file: `data/figures/charts.json (${chart.id})`,
    generated: true,
  }));

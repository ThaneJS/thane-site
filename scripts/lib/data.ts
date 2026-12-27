/**
 * The figures of the site. Each is a record in `content/data/<dataset>.json`, with its source and its date, and a page names a
 * record and never a number: a record that is missing or not whole fails the build.
 */
import { existsSync } from 'node:fs';
import type { ChartData, ChartRow, RaceData, StatData } from '../../src/app/models/chart.model.js';
import { SITE, readJson } from './paths.js';

export interface DataRecord {
  id: string;
  measure: string;
  subject: string;
  version?: string;
  entry?: string;
  value: number;
  unit: string;
  low?: number;
  high?: number;
  sampleSize?: number;
}
export interface Dataset {
  id: string;
  title: string;
  measured: string;
  run: string;
  source: string;
  date: string;
  dateMeans: string;
  sampleSize: number;
  method: string;
  records: DataRecord[];
  operations?: { id: string; label: string; description: string }[];
  history?: {
    run: string;
    source: string;
    score: number;
    place: number;
    entries: number;
    /** Among the entries that the benchmark has no note on */
    placeWithoutNote: number;
    entriesWithoutNote: number;
  }[];
  rounds?: {
    round: number;
    change: string;
    cost: number;
    low: number;
    high: number;
    turns: number;
    tokens: number;
    thousandCharactersRead: number;
  }[];
}
interface ChartFile {
  id: string;
  dataset: string;
  title: string;
  form: ChartData['form'];
  measures: string[];
  order?: 'given';
  prefix?: string;
  unit: string;
  decimals: number;
  better: 'lower' | 'higher';
  measured: string;
  choose?: boolean;
}
interface StatFile {
  id: string;
  figure: { record: string } | { ratio: [string, string] };
  decimals: number;
  round?: 'down';
  prefix?: string;
  suffix?: string;
  sentence: string;
  href: string;
}

const NEEDED = [
  'id',
  'title',
  'measured',
  'run',
  'source',
  'date',
  'dateMeans',
  'sampleSize',
  'method',
  'records',
] as const;

export const datasets = new Map<string, Dataset>();
for (const name of [...new Bun.Glob('*.json').scanSync(`${SITE}/content/data`)].sort()) {
  if (name === 'charts.json' || name === 'stats.json') continue;
  const dataset = readJson<Dataset>(`${SITE}/content/data/${name}`);
  for (const field of NEEDED) if (dataset[field] === undefined) throw new Error(`content/data/${name} has no ${field}`);
  const seen = new Set<string>();
  for (const record of dataset.records) {
    for (const field of ['id', 'measure', 'subject', 'unit'] as const) {
      if (!record[field]) throw new Error(`content/data/${name}: a record has no ${field}: ${JSON.stringify(record)}`);
    }
    if (typeof record.value !== 'number' || Number.isNaN(record.value))
      throw new Error(`content/data/${name}: ${record.id} has no value`);
    if (seen.has(record.id)) throw new Error(`content/data/${name}: two records are called ${record.id}`);
    seen.add(record.id);
  }
  datasets.set(dataset.id, dataset);
}

/** `js-framework-benchmark/score.thane` */
export const record = (address: string): DataRecord & { dataset: Dataset } => {
  const slash = address.indexOf('/');
  const dataset = datasets.get(address.slice(0, slash));
  const found = dataset?.records.find((one) => one.id === address.slice(slash + 1));
  if (!dataset || !found) throw new Error(`No record ${address} in data/`);
  return { ...found, dataset };
};

/** A record's figure as text, with the decimals it was given */
export const figure = (address: string): string => {
  const { value, unit } = record(address);
  const decimals = /dollars/.test(unit)
    ? 2
    : /fastest/.test(unit)
      ? 2
      : /^KB$/.test(unit)
        ? 1
        : Number.isInteger(value)
          ? 0
          : 1;
  return value.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

const FIRST = ['Thane', 'Vanilla JavaScript', 'Ripple', 'Solid', 'Svelte', 'Vue', 'React', 'Angular'];

export const charts: ChartData[] = readJson<ChartFile[]>(`${SITE}/content/data/charts.json`).map((chart) => {
  const dataset = datasets.get(chart.dataset);
  if (!dataset) throw new Error(`content/data/charts.json: ${chart.id} names the dataset ${chart.dataset}`);
  const rows = (measure: string): ChartRow[] => {
    const found = dataset.records.filter((one) => one.measure === measure);
    if (found.length === 0) throw new Error(`content/data/charts.json: ${chart.id}: no record measures ${measure}`);
    if (chart.order !== 'given')
      found.sort((a, b) => (chart.better === 'lower' ? a.value - b.value : b.value - a.value));
    return found.map(({ subject, version, value, low, high }) => ({
      name: subject,
      value,
      ...(version ? { version } : {}),
      ...(low !== undefined && high !== undefined ? { low, high } : {}),
    }));
  };
  const panels =
    chart.form === 'multiples'
      ? (dataset.operations ?? []).map(({ id, label }) => ({
          title: label[0]!.toUpperCase() + label.slice(1),
          rows: rows(id),
        }))
      : chart.measures.map((measure) => ({ title: '', rows: rows(measure) }));
  const names = panels[0]!.rows.map((row) => row.name);
  return {
    id: chart.id,
    title: chart.title,
    form: chart.form,
    unit: chart.unit,
    ...(chart.prefix ? { prefix: chart.prefix } : {}),
    decimals: chart.decimals,
    better: chart.better,
    panels,
    ...(chart.choose
      ? {
          shown:
            chart.form === 'multiples'
              ? ['Thane', 'Vanilla JavaScript', 'React', 'Svelte']
              : names.filter((name) => FIRST.includes(name)),
        }
      : {}),
    measured: chart.measured,
    run: dataset.run,
    date: dataset.date,
    source: dataset.source,
    method: dataset.method,
    data: `/data/${dataset.id}.json`,
    href: `/benchmarks/charts/${chart.id}`,
  };
});

export const chartOf = (id: string): ChartData => {
  const chart = charts.find((one) => one.id === id);
  if (!chart) throw new Error(`No chart ${id} in content/data/charts.json`);
  return chart;
};

/** Text with records in it: `{app-size/counter.react} KB` */
export const withFigures = (text: string): string =>
  text.replace(/\{([a-z][\w-]*\/[\w.-]+)\}/g, (_all, address: string) => figure(address));

export const stats: StatData[] = readJson<StatFile[]>(`${SITE}/content/data/stats.json`).map((stat) => {
  let value: number;
  let from: Dataset;
  if ('record' in stat.figure) {
    const found = record(stat.figure.record);
    value = found.value;
    from = found.dataset;
  } else {
    const [over, under] = stat.figure.ratio.map(record) as [ReturnType<typeof record>, ReturnType<typeof record>];
    value = over.value / under.value;
    from = over.dataset;
  }
  if (stat.round === 'down') value = Math.floor(value * 10 ** stat.decimals) / 10 ** stat.decimals;
  return {
    id: stat.id,
    value,
    decimals: stat.decimals,
    prefix: stat.prefix ?? '',
    suffix: stat.suffix ?? '',
    sentence: withFigures(stat.sentence),
    href: stat.href,
    method: `${from.run}: how it was measured`,
  };
});

export const statOf = (id: string): StatData => {
  const stat = stats.find((one) => one.id === id);
  if (!stat) throw new Error(`No figure ${id} in content/data/stats.json`);
  return stat;
};

/** The medians of three operations, for the replay */
export const race = (): RaceData => {
  const dataset = datasets.get('js-framework-benchmark')!;
  const wanted = ['01_run1k', '03_update10th1k_x16', '07_create10k'];
  return {
    run: `js-framework-benchmark, ${dataset.run}`,
    source: dataset.source,
    tasks: wanted.map((id) => {
      const operation = dataset.operations?.find((one) => one.id === id);
      if (!operation) throw new Error(`The benchmark has no operation ${id}`);
      return {
        name: operation.description
          .replace(/\s*\(.*/, '')
          .replace(/\.$/, '')
          .replace(/^./, (first) => first.toUpperCase()),
        lanes: dataset.records
          .filter((one) => one.measure === id && one.subject !== 'Vanilla JavaScript')
          .map(({ subject, value }) => ({ name: subject, ms: value }))
          .sort((a, b) => a.ms - b.ms),
      };
    }),
  };
};

export const csv = (dataset: Dataset): string => {
  const fields = ['id', 'measure', 'subject', 'version', 'value', 'unit', 'low', 'high', 'sampleSize'] as const;
  const cell = (value: unknown): string => {
    const text = value === undefined ? '' : String(value);
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return `${[...fields, 'run', 'date', 'source'].join(',')}\n${dataset.records
    .map((one) =>
      [
        ...fields.map((field) => cell(field === 'sampleSize' ? (one.sampleSize ?? dataset.sampleSize) : one[field])),
        cell(dataset.run),
        dataset.date,
        dataset.source,
      ].join(','),
    )
    .join('\n')}\n`;
};

export const hasData = (name: string): boolean => existsSync(`${SITE}/content/data/${name}.json`);

/**
 * Writes `data/figures/js-framework-benchmark.json` from an official run of js-framework-benchmark:
 *
 *   bun scripts/refresh/js-framework-benchmark.ts 2026/chrome158
 *
 * The results page of a run is a script that holds every sample. This takes the median of each, as the page does, and
 * works out the page's own overall score: for each of the nine operations how many times slower an entry is than the
 * fastest keyed entry, and the weighted geometric mean of those, with the benchmark's weights.
 *
 * The benchmark puts a note on an entry whose app does by hand what a framework is for, such as changing the DOM (#772). Thane's place is worked out among all entries, and among those without a note.
 */
import { SITE, write } from '../../src/build/paths.js';

const SITE_OF_RESULTS = 'https://krausest.github.io/js-framework-benchmark';
const WEIGHTS_SOURCE =
  'https://github.com/krausest/js-framework-benchmark/blob/master/webdriver-ts-results/src/Common.ts';
const WEIGHTS = [
  0.64280248137063, 0.5607178150466176, 0.5643800750716564, 0.1925635870170522, 0.13200612879341714, 0.5277091212292658,
  0.5644449600965534, 0.5508359820582848, 0.4225836631419211,
];

/** The entries that the site names, by their folder in the benchmark */
const NAMED: [folder: string, name: string][] = [
  ['keyed/thane', 'Thane'],
  ['keyed/vanillajs', 'Vanilla JavaScript'],
  ['keyed/ripple', 'Ripple'],
  ['keyed/solid', 'Solid'],
  ['keyed/svelte', 'Svelte'],
  ['keyed/vue', 'Vue'],
  ['keyed/react-hooks', 'React'],
  ['keyed/angular-cf-signals-nozone', 'Angular'],
];

interface Entry {
  name: string;
  dir: string;
  keyed: boolean;
  /** The notes that the benchmark has on it, by the number of their issue */
  issues?: number[];
}
interface Samples {
  f: number;
  b: { b: number; v: Record<string, number[]> }[];
}

const readRun = async (run: string) => {
  const page = await (await fetch(`${SITE_OF_RESULTS}/${run}.html`)).text();
  const script = /src="\.\/((?:results|index)-[^"]+\.js)"/.exec(page)?.[1];
  // A page of an earlier year holds its script itself
  const text = script ? await (await fetch(`${SITE_OF_RESULTS}/${run.split('/')[0]}/${script}`)).text() : page;

  /** The value of an array literal in the script. It holds names, numbers and nothing that runs. */
  const literal = <T>(start: RegExp): T => {
    const match = start.exec(text);
    if (!match) throw new Error(`${run}: its script is not as it was: nothing matches ${start}`);
    // The pattern starts at the `=` before the literal
    const from = match.index + 1;
    let depth = 0;
    let quote = '';
    let at = from;
    for (; at < text.length; at++) {
      const char = text[at]!;
      if (quote) {
        if (char === '\\') at++;
        else if (char === quote) quote = '';
      } else if (char === '`' || char === '"' || char === "'") quote = char;
      else if (char === '[' || char === '{') depth++;
      else if ((char === ']' || char === '}') && --depth === 0) break;
    }
    // Strings first, so that nothing inside one is taken for a name or a number
    const json = text
      .slice(from, at + 1)
      .replace(
        /`((?:[^`\\]|\\.)*)`|"(?:[^"\\]|\\.)*"|([{,])([A-Za-z_]\w*):|!0|!1|([[,:]-?)\./g,
        (all, quoted?: string, before?: string, name?: string, sign?: string) =>
          quoted !== undefined
            ? JSON.stringify(quoted)
            : name !== undefined
              ? `${before}"${name}":`
              : sign !== undefined
                ? `${sign}0.`
                : all === '!0'
                  ? 'true'
                  : all === '!1'
                    ? 'false'
                    : all,
      );
    return JSON.parse(json) as T;
  };

  const samples = literal<Samples[]>(/=\[\{f:0,b:\[/);
  const entries = literal<Entry[]>(/=\[\{name:[`"][^`"]+[`"],dir:/);
  const operations =
    literal<{ id: string; label: string; description: string; type: number }[]>(/=\[\{id:[`"]01_run1k[`"]/);
  const browser = /Chrome \d+(?:\.\d+)+/.exec(text)?.[0] ?? run;

  const median = (values: number[]): number => {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = sorted.length >> 1;
    return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
  };

  const medians = new Map<string, Map<string, number>>();
  let sampleSize = 0;
  for (const { f, b } of samples) {
    const entry = entries[f]!;
    if (!entry.keyed) continue;
    const values = new Map<string, number>();
    for (const { b: index, v } of b) {
      const all = v['total'] ?? v['DEFAULT'] ?? [];
      if (v['total']) sampleSize = Math.max(sampleSize, all.length);
      values.set(operations[index]!.id, median(all));
    }
    medians.set(entry.name, values);
  }

  const cpu = operations.filter((one) => one.type === 0);
  if (cpu.length !== WEIGHTS.length)
    throw new Error(`${run}: ${cpu.length} operations, and weights for ${WEIGHTS.length}`);
  const fastest = new Map(
    cpu.map(({ id }) => [id, Math.min(...[...medians.values()].map((one) => one.get(id) ?? Infinity))]),
  );
  const score = (values: Map<string, number>): number => {
    let sum = 0;
    for (const [index, { id }] of cpu.entries()) {
      const value = values.get(id);
      if (value === undefined) return NaN;
      sum += WEIGHTS[index]! * Math.log(value / fastest.get(id)!);
    }
    return Math.exp(sum / WEIGHTS.reduce((a, b) => a + b, 0));
  };
  const ranking = [...medians]
    .map(([name, values]) => ({ name, score: score(values) }))
    .filter((one) => !Number.isNaN(one.score))
    .sort((a, b) => a.score - b.score);
  const notes = new Map(entries.map(({ name, issues }) => [name, issues ?? []]));
  const plain = ranking.filter(({ name }) => notes.get(name)!.length === 0);
  return { browser, entries, medians, cpu, sampleSize, score, ranking, notes, plain };
};

const run = process.argv[2] ?? '2026/chrome158';
const { browser, entries, medians, cpu, sampleSize, score, ranking, notes, plain } = await readRun(run);

const round = (value: number, digits: number): number => Number(value.toFixed(digits));
const records: object[] = [];
for (const [folder, name] of NAMED) {
  const entry = entries.find((one) => one.dir === folder && one.keyed);
  const values = entry && medians.get(entry.name);
  if (!entry || !values) throw new Error(`${run}: no keyed entry ${folder}`);
  const version = /-v([^-]+(?:-[a-z]+\.\d+)?)/.exec(entry.name)?.[1];
  const about = { subject: name, ...(version ? { version } : {}), entry: entry.name };
  const id = name.toLowerCase().replaceAll(' ', '-');
  records.push({
    id: `score.${id}`,
    measure: 'score',
    ...about,
    value: round(score(values), 2),
    unit: 'times the fastest',
  });
  records.push({
    id: `size.${id}`,
    measure: 'size',
    ...about,
    value: round(values.get('42_size-compressed')!, 1),
    unit: 'KB',
  });
  records.push({
    id: `first-paint.${id}`,
    measure: 'first-paint',
    ...about,
    value: round(values.get('43_first-paint')!, 1),
    unit: 'ms',
  });
  for (const { id: operation } of cpu) {
    records.push({
      id: `${operation}.${id}`,
      measure: operation,
      ...about,
      value: round(values.get(operation)!, 1),
      unit: 'ms',
    });
  }
}
const placeIn = (list: { name: string }[]): number => list.findIndex(({ name }) => name.startsWith('thane-')) + 1;
const place = placeIn(ranking);
records.push({ id: 'rank.thane', measure: 'rank', subject: 'Thane', value: place, unit: 'place' });
records.push({ id: 'rank.entries', measure: 'rank', subject: 'Keyed entries', value: ranking.length, unit: 'entries' });
records.push({
  id: 'rank.thane-without-note',
  measure: 'rank',
  subject: 'Thane, of the entries without a note',
  value: placeIn(plain),
  unit: 'place',
});
records.push({
  id: 'rank.entries-without-note',
  measure: 'rank',
  subject: 'Keyed entries without a note',
  value: plain.length,
  unit: 'entries',
});

/** The earlier runs of the year that have Thane, the good and the less good */
const history: object[] = [];
const [year, version] = run.split('/chrome');
for (let earlier = Number(version); earlier > Number(version) - 14; earlier--) {
  const address = `${SITE_OF_RESULTS}/${year}/chrome${earlier}.html`;
  if ((await fetch(address, { method: 'HEAD' })).status !== 200) continue;
  const past = await readRun(`${year}/chrome${earlier}`).catch((error: unknown) => {
    console.log(`${earlier} is left out: ${String(error)}`);
    return undefined;
  });
  if (!past) continue;
  const at = placeIn(past.ranking) - 1;
  if (at === -1) continue;
  history.push({
    run: `Chrome ${earlier}`,
    source: address,
    entry: past.ranking[at]!.name,
    score: round(past.ranking[at]!.score, 2),
    place: at + 1,
    entries: past.ranking.length,
    placeWithoutNote: placeIn(past.plain),
    entriesWithoutNote: past.plain.length,
  });
}

const dataset = {
  id: 'js-framework-benchmark',
  title: 'js-framework-benchmark',
  measured:
    'Medians of an official run of the public benchmark, keyed entries. Each entry is the same table app, written by people who know the framework.',
  run: browser.replace(/^(Chrome \d+).*/, '$1'),
  browser,
  source: `${SITE_OF_RESULTS}/${run}.html`,
  weights: WEIGHTS_SOURCE,
  date: process.argv[3] ?? new Date().toISOString().slice(0, 10),
  dateMeans: 'the day the results were read',
  sampleSize,
  method: '/benchmarks/js-framework-benchmark#method',
  operations: cpu.map(({ id, label, description }) => ({ id, label, description })),
  ahead: ranking.slice(0, place - 1).map(({ name, score: value }) => ({
    entry: name,
    score: round(value, 2),
    notes: notes.get(name),
  })),
  history,
  records,
};
write(`${SITE}/data/figures/js-framework-benchmark.json`, `${JSON.stringify(dataset, null, 2)}\n`);
console.log(
  `${browser}: Thane is number ${place} of ${ranking.length} keyed entries, and ${placeIn(plain)} of the ${plain.length} without a note`,
);
console.table(
  records.filter((one) => /^(score|size|first-paint)\./.test((one as { id: string }).id)).map((one) => ({ ...one })),
);
console.log(
  ranking
    .slice(0, 8)
    .map((one) => `${one.name} ${one.score.toFixed(4)}`)
    .join('\n'),
);

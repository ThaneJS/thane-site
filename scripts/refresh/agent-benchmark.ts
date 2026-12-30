/** Writes `data/figures/agent-benchmark.json` from the table of results in Thane's `docs/benchmarks/agent-framework-benchmark.md` */
import { SITE, THANE_TEXTS, read, write } from '../../src/build/paths.js';

const text = read(`${THANE_TEXTS}/docs/benchmarks/agent-framework-benchmark.md`);
const table = text.slice(text.indexOf('| Framework '), text.indexOf('The row of Thane is'));
const rows = table
  .trim()
  .split('\n')
  .slice(2)
  .map((line) =>
    line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.replace(/[*$,]/g, '').trim()),
  );
const NAMES: Record<string, string> = { 'React without Next.js': 'React with Vite' };
const records = rows.flatMap(([name = '', cost, range = '', minutes, tokens, lines, script, paint, blocked]) => {
  const subject = NAMES[name] ?? name;
  const id = subject.toLowerCase().replace(/[^a-z]+/g, '-');
  const [low, high] = range.split('–').map(Number);
  const sampleSize = name === 'ReactiveScript' ? 2 : 3;
  const about = { subject, sampleSize };
  return [
    { id: `cost.${id}`, measure: 'cost', ...about, value: Number(cost), low, high, unit: 'US dollars' },
    { id: `minutes.${id}`, measure: 'minutes', ...about, value: Number(minutes), unit: 'minutes' },
    { id: `tokens.${id}`, measure: 'tokens', ...about, value: Number(tokens), unit: 'million tokens' },
    { id: `lines.${id}`, measure: 'lines', ...about, value: Number(lines), unit: 'lines of code' },
    { id: `script.${id}`, measure: 'script', ...about, value: Number(script), unit: 'KiB' },
    { id: `largest-content.${id}`, measure: 'largest-content', ...about, value: Number(paint), unit: 'ms' },
    { id: `blocked.${id}`, measure: 'blocked', ...about, value: Number(blocked), unit: 'ms' },
  ];
});
if (rows.length < 7 || records.some((one) => Number.isNaN(one.value))) throw new Error('The table is not as it was');
const rounds = [
  ...text.matchAll(/^\| (\d)\. (.+?)\s*\| \$([\d.]+) \|\s*([\d.]+)–([\d.]+) \|\s*(\d+) \|\s*([\d.]+) \|\s*(\d+) \|$/gm),
].map(([, round, change, cost, low, high, turns, tokens, read_]) => ({
  round: Number(round),
  change: change!.replaceAll('`', ''),
  cost: Number(cost),
  low: Number(low),
  high: Number(high),
  turns: Number(turns),
  tokens: Number(tokens),
  thousandCharactersRead: Number(read_),
}));
for (const one of rounds) {
  records.push({
    id: `round-${one.round}`,
    measure: 'rounds',
    subject: `Round ${one.round}`,
    sampleSize: 3,
    value: one.cost,
    low: one.low,
    high: one.high,
    unit: 'US dollars',
  });
}
write(
  `${SITE}/data/figures/agent-benchmark.json`,
  `${JSON.stringify(
    {
      id: 'agent-benchmark',
      title: 'The agent framework benchmark',
      measured:
        'A coding agent builds one complete app from a written spec until its 54 tests pass. Medians of three sessions.',
      run: '25 and 26 December 2026',
      source: 'https://github.com/thanejs/thane/blob/master/docs/benchmarks/agent-framework-benchmark.md',
      original: 'https://nolanlawson.com/2026/10/28/the-ai-cost-of-javascript-frameworks/',
      date: '2026-12-26',
      dateMeans: 'the day of the last session',
      sampleSize: 3,
      method: '/benchmarks/agents#method',
      rounds,
      records,
    },
    null,
    2,
  )}\n`,
);
console.log(`${records.length} records, ${rounds.length} rounds`);

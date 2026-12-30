/** Writes `data/figures/build-checks.json`: what the build refuses, counted in Thane's own rule list and its scenarios page */
import { SITE, THANE_TEXTS, read, write } from '../../src/build/paths.js';

const rules = read(`${THANE_TEXTS}/docs/reactivity-rules.md`);
const ids = new Set([...rules.matchAll(/<a id="([a-z]{2}-\d+)"><\/a>/g)].map((match) => match[1]!));
const lint = read(`${THANE_TEXTS}/docs/lint-rules.md`);
const codes = new Set([...lint.matchAll(/^#{2,3} (THANE\d+) — /gm)].map((match) => match[1]!));
const scenarios = read(`${THANE_TEXTS}/docs/benchmarks/reactivescript-scenarios.md`);
const count = (label: string): number => {
  const found = new RegExp(`^\\| \\**${label}\\**\\s*\\| \\**(\\d+)`, 'm').exec(scenarios)?.[1];
  if (!found) throw new Error(`The scenarios page has no row "${label}"`);
  return Number(found);
};
if (ids.size === 0 || codes.size === 0)
  throw new Error('No rules or no codes found: the documents are not as they were');
write(
  `${SITE}/data/figures/build-checks.json`,
  `${JSON.stringify(
    {
      id: 'build-checks',
      title: 'What the build refuses',
      measured:
        "Counted in Thane's own list of reactivity rules and error codes, and in the programs another checker rejects.",
      run: 'docs/reactivity-rules.md and docs/lint-rules.md',
      source: 'https://github.com/thanejs/thane/blob/master/docs/reactivity-rules.md',
      date: new Date().toISOString().slice(0, 10),
      dateMeans: 'the day the lists were counted',
      sampleSize: 1,
      method: '/benchmarks/what-the-build-refuses#method',
      records: [
        { id: 'rules', measure: 'rules', subject: 'Reactivity rules', value: ids.size, unit: 'rules' },
        { id: 'codes', measure: 'codes', subject: 'Error codes', value: codes.size, unit: 'codes' },
        {
          id: 'scenarios.refused',
          measure: 'scenarios',
          subject: 'Refused by the build',
          value: count('Refused by the build'),
          unit: 'programs',
        },
        {
          id: 'scenarios.correct',
          measure: 'scenarios',
          subject: 'Builds, and is correct',
          value: count('Builds, and is correct'),
          unit: 'programs',
        },
        {
          id: 'scenarios.misbehaves',
          measure: 'scenarios',
          subject: 'Builds, and misbehaves',
          value: count('Builds, and misbehaves'),
          unit: 'programs',
        },
        {
          id: 'scenarios.no-equivalent',
          measure: 'scenarios',
          subject: 'No equivalent in Thane',
          value: count('No equivalent in Thane'),
          unit: 'programs',
        },
      ],
    },
    null,
    2,
  )}\n`,
);
console.log(`${ids.size} rules, ${codes.size} codes`);

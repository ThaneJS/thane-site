/**
 * Writes `advanced-store/coverage.json`: which line of the advanced store shows which capability.
 *
 *   bun scripts/coverage-lines.ts           writes it
 *   bun scripts/coverage-lines.ts --check   fails when it is not up to date
 *
 * A line is marked in the code, by a comment above it: `// covers: <area>: <what> [export, export]`. Both ways fail
 * when an area of AREAS has no line, or an export of Thane has none.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import * as router from 'thane/router';
import * as thane from 'thane';

const app = resolve(import.meta.dir, '../content/examples/apps/advanced-store').replaceAll('\\', '/');
const target = `${app}/coverage.json`;

const AREAS = [
  'Loaded data',
  'Saving',
  'Failure on demand',
  'Search and filters',
  'Large lists',
  'Routing',
  'Head data',
  'Forms',
  'Composition',
  'DOM access',
  'Effects',
  'Fine control',
  'Persistence',
  'Theming',
  'Accessibility',
  'Delivery',
  'Tests',
];

/** What is shown by a file that has no place for a comment, or is not part of the app: the line is the first with `text` */
const ELSEWHERE = [
  { capability: 'Delivery: prerendered pages', file: 'package.json', text: '--prerender' },
  { capability: 'Delivery: a size report', file: 'README.md', text: '## Size' },
  { capability: 'Tests: unit tests for the state', file: 'tests/checkout.form.test.ts', text: "test('" },
  {
    capability: 'Tests: end-to-end tests for the main flows',
    file: '../tests/advanced-store.spec.ts',
    text: 'test.describe',
  },
];

interface Entry {
  capability: string;
  file: string;
  line: number;
  exports?: string[];
}

const MARKER = /^\s*(?:\/\/|\/\*) covers: (.+?)(?: \[(.+)\])?(?: \*\/)?$/;
const COMMENT = /^\s*(\/\/|\/\*|\*)/;

const linesOf = (file: string): string[] => readFileSync(`${app}/${file}`, 'utf8').split('\n');

const marked = (file: string): Entry[] => {
  const lines = linesOf(file);
  return lines.flatMap((text, index) => {
    const [, capability, exports] = MARKER.exec(text) ?? [];
    if (!capability) return [];
    const line = lines.findIndex((one, at) => at > index && one.trim() !== '' && !COMMENT.test(one)) + 1;
    if (line === 0) throw new Error(`${file}:${index + 1} marks no line`);
    return [{ capability, file, line, ...(exports && { exports: exports.split(', ') }) }];
  });
};

const entries: Entry[] = [
  ...readdirSync(`${app}/src`, { recursive: true, encoding: 'utf8' })
    .map((name) => `src/${name.replaceAll('\\', '/')}`)
    .filter((name) => /\.(ts|css)$/.test(name))
    .sort()
    .flatMap(marked),
  ...ELSEWHERE.map(({ capability, file, text }) => {
    const line = linesOf(file).findIndex((one) => one.includes(text)) + 1;
    if (line === 0) throw new Error(`${file} has no line with ${text}`);
    return { capability, file, line };
  }),
];
const area = (entry: Entry): string => entry.capability.split(':')[0]!;
entries.sort((a, b) => AREAS.indexOf(area(a)) - AREAS.indexOf(area(b)));

const known = [...Object.keys(thane), ...Object.keys(router)];
const shown = new Set(entries.flatMap(({ exports = [] }) => exports));
const wrong = [
  ...entries.filter((entry) => !AREAS.includes(area(entry))).map(({ capability }) => `No area is called ${capability}`),
  ...AREAS.filter((one) => !entries.some((entry) => area(entry) === one)).map((one) => `Nothing shows ${one}`),
  ...known.filter((name) => !shown.has(name)).map((name) => `Nothing shows the export ${name}`),
  ...[...shown].filter((name) => !known.includes(name)).map((name) => `Thane exports no ${name}`),
];

const text = `${JSON.stringify(entries, null, 2)}\n`;
if (process.argv.includes('--check')) {
  const there = readFileSync(target, 'utf8');
  if (JSON.stringify(JSON.parse(there)) !== JSON.stringify(entries)) wrong.push('coverage.json is not up to date');
} else {
  await Bun.write(target, text);
}
if (wrong.length > 0) {
  console.error(wrong.join('\n'));
  process.exit(1);
}
console.log(`${entries.length} lines for ${AREAS.length} areas and ${known.length} exports`);

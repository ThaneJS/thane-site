/**
 * Writes `data/thane/`: what the pages use of Thane's repository, and its npm package does not hold. The texts are
 * those of the version that is installed. Run it after `bun add --exact thane@<version>`:   bun run refresh:thane
 */
import { site } from '../../site.config.js';
import { apiEntries } from '../../src/build/api.js';
import { THANE_TEXTS, thanePackage, write } from '../../src/build/paths.js';

const TEXTS = [
  'CHANGELOG.md',
  'docs/lint-rules.md',
  'docs/reactivity-rules.md',
  'docs/benchmarks/agent-framework-benchmark.md',
  'docs/benchmarks/reactivescript-scenarios.md',
];

const tag = thanePackage.version;
const fetchText = async (path: string): Promise<string> => {
  const response = await fetch(
    `${site.repository.replace('https://github.com', 'https://raw.githubusercontent.com')}/${tag}/${path}`,
  );
  if (!response.ok) throw new Error(`${path} at ${tag}: ${response.status}`);
  return (await response.text()).replaceAll('\r\n', '\n');
};

await Promise.all(TEXTS.map(async (path) => write(`${THANE_TEXTS}/${path}`, await fetchText(path))));

/** The line each export is declared at, for the "Source" link of its page */
const files = [...new Set(apiEntries.map(({ declaredIn }) => declaredIn))].sort();
const sources = new Map(
  await Promise.all(files.map(async (path) => [path, (await fetchText(path)).split('\n')] as const)),
);
const lines: Record<string, number> = {};
for (const { name, declaredIn } of apiEntries) {
  const declaration = new RegExp(
    `^export (?:declare )?(?:async )?(?:const|function|interface|type|class|let) ${name}\\b`,
  );
  const at = sources.get(declaredIn)!.findIndex((line) => declaration.test(line));
  if (at !== -1) lines[name] = at + 1;
}
write(`${THANE_TEXTS}/source.json`, `${JSON.stringify({ version: thanePackage.version, lines }, null, 2)}\n`);
console.log(`${TEXTS.length} texts and ${Object.keys(lines).length} lines of Thane ${thanePackage.version}`);

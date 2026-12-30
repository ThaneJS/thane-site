/**
 * What a visitor's browser loads, page by page, from the build in `dist/`. Run it after `bun run build`:
 *
 *   bun run sizes            prints the table
 *   bun run sizes --write    writes it into README.md
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const root = `${import.meta.dir}/..`;
const read = (file: string): Buffer => readFileSync(`${root}/dist/${file}`);

/** A script, and every script it imports, but not the ones it loads later with `import()` */
const withImports = (file: string, found = new Set<string>()): Set<string> => {
  if (found.has(file)) return found;
  found.add(file);
  for (const [, name] of read(file)
    .toString()
    .matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g))
    withImports(name!, found);
  return found;
};

const row = (what: string, files: string[]): string => {
  const sum = (size: (content: Buffer) => number): string =>
    `${(files.reduce((total, file) => total + size(read(file)), 0) / 1000).toFixed(1)} KB`;
  const sizes = [
    sum((one) => one.length),
    sum((one) => gzipSync(one).length),
    sum((one) => brotliCompressSync(one).length),
  ];
  return `| ${what} | ${files.length} | ${sizes.join(' | ')} |`;
};

const html = read('index.html').toString();
const first = [...html.matchAll(/(?:modulepreload" href|module" src)="\/([^"]+\.js)"/g)].map(([, file]) => file!);
/** A page's script has the name of its file in `src/app/pages` */
const pageOf = (file: string): string => file.replace(/-\w+\.js$/, '');
const named = new Set(readdirSync(`${root}/src/app/pages`).map((file) => file.replace(/\.\w+$/, '')));
const pages = readdirSync(`${root}/dist`).filter((file) => named.has(pageOf(file)) && !first.includes(file));

const table = [
  '| What | Files | As it is | gzip | brotli |',
  '| --- | ---: | ---: | ---: | ---: |',
  row('The list, with its products in the HTML', ['index.html']),
  row('The scripts of that first page, with their styles', first),
  ...pages.map((page) =>
    row(
      `More for \`${pageOf(page)}\`, when it is first opened`,
      [...withImports(page)].filter((file) => !first.includes(file)),
    ),
  ),
].join('\n');

if (process.argv.includes('--write')) {
  const readme = readFileSync(`${root}/README.md`, 'utf8');
  writeFileSync(
    `${root}/README.md`,
    readme.replace(/(<!-- sizes -->\n)[\s\S]*?(<!-- \/sizes -->)/, (_, start, end) => `${start}\n${table}\n${end}`),
  );
} else {
  console.log(table);
}

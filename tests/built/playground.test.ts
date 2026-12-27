import { expect, test } from 'bun:test';
import { playgroundCompiler } from '../../scripts/lib/compiled.js';
import { DIST, readJson } from '../../scripts/lib/paths.js';

/**
 * Every example and every step of the tutorial, built by the compiler that the playground runs: the pages are built by
 * Thane's command line, and a reader who opens one has to get the same.
 */
interface Entry {
  id: string;
  title: string;
}
const at = `${DIST}/playground/examples`;
const { compile, complete, describe } = await playgroundCompiler();
const build = async (files: Record<string, string>, entry = 'src/main.ts') => {
  const result = await compile(files, { entry, hot: true, fresh: true });
  return result.diagnostics.filter(({ severity }) => severity === 'error');
};

test('every example builds in the playground, and of an error the fixed side', async () => {
  const wrong: string[] = [];
  for (const { id } of readJson<Entry[]>(`${at}/index.json`)) {
    const { files } = readJson<{ files: Record<string, string> }>(`${at}/${id}.json`);
    const errors = await build(files);
    if (errors.length > 0) wrong.push(`${id}: ${errors.map((one) => `${one.code} ${one.message}`).join('; ')}`);
  }
  expect(wrong).toEqual([]);
}, 300_000);

test('every step of the tutorial can be solved, and its answer builds', async () => {
  const wrong: string[] = [];
  for (const { steps } of readJson<{ steps: { path: string }[] }[]>(`${DIST}/_lessons/index.json`)) {
    for (const { path } of steps) {
      const step = `${DIST}/_lessons${path.slice('/learn'.length)}.json`;
      const errors = await build(readJson<{ answer: Record<string, string> }>(step).answer);
      if (errors.length > 0) wrong.push(`${path}: ${errors.map((one) => `${one.code} ${one.message}`).join('; ')}`);
    }
  }
  expect(wrong).toEqual([]);
}, 120_000);

test('TypeScript answers at each letter that is typed', async () => {
  const { files } = readJson<{ files: Record<string, string> }>(`${at}/counter.json`);
  await build(files);
  const name = 'src/counter.component.ts';
  const source = files[name]!;
  const end = source.indexOf('\n', source.indexOf('const doubled'));
  const typed = '\nconst text = count().toFixed(doub';
  const offered = (letters: number): string[] => {
    const text = source.slice(0, end) + typed.slice(0, letters) + source.slice(end);
    const trigger = typed[letters - 1] === '.' ? '.' : undefined;
    return complete(name, text, end + letters, trigger).map((one) => one.name);
  };
  for (let letters = 1; letters <= typed.length; letters++) offered(letters);
  expect(offered(typed.indexOf('.') + 1)).toContain('toFixed');
  expect(offered(typed.length)).toContain('doubled');
  expect(describe(name, source, source.indexOf('doubled'))?.text).toContain('number');
});

test('a file that is added, renamed or removed is found, or missed, at the next build', async () => {
  const { files } = readJson<{ files: Record<string, string> }>(`${at}/counter.json`);
  const name = 'src/counter.component.ts';
  const codes = async (changes: Record<string, string>): Promise<string[]> => {
    const result = await compile({ ...files, ...changes }, { entry: 'src/main.ts', hot: true });
    return result.diagnostics.filter(({ severity }) => severity === 'error').map(({ code }) => code);
  };
  const using = (module: string): string =>
    files[name]!.replace("from 'thane';", `from 'thane';\nimport { tea } from './${module}.js';`).replace(
      'Clicked',
      '${tea}: clicked',
    );
  const tea = "export const tea = 'Ceylon';\n";
  expect(await codes({})).toEqual([]);
  // The file and its import come in one build
  expect(await codes({ [name]: using('tea'), 'src/tea.ts': tea })).toEqual([]);
  // The import is there first
  expect(await codes({ [name]: using('leaf'), 'src/tea.ts': tea })).toEqual(['TS2307']);
  expect(await codes({ [name]: using('leaf'), 'src/leaf.ts': tea })).toEqual([]);
  expect(await codes({ [name]: using('leaf') })).toEqual(['TS2307']);
  expect(await codes({ [name]: using('leaf'), 'src/leaf.ts': '' })).not.toEqual([]);
  expect(await codes({ [name]: using('leaf'), 'src/leaf.ts': tea })).toEqual([]);
});

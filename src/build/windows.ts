/** An example of the site as `<CodeWindow>`: its files between the tags, and what the build knows of them as props */
import type { CodeFile, CodeSide, CodeWindowData } from '../app/models/Code.js';
import { FRAMEWORK_NAMES } from '../../site.config.js';
import { compiledOutput } from './compiled.js';
import { changedLines } from './diff.js';
import { hasTexts, type Example, type Side } from './examples.js';
import { component, fence, languageOfFile } from './markdown.js';
import { hash } from './paths.js';

export const SIDE_LABELS: Record<string, string> = {
  thane: 'Thane',
  before: 'Before',
  after: 'After',
  example: '',
  ...FRAMEWORK_NAMES,
  ripple: 'Ripple',
};

/** The address of an example's module: its name carries the hash of what it holds */
export const moduleAddress = (example: Example, side: Side): string =>
  `/_x/${example.id}-${side.name}-${hash(side.module!.code).slice(0, 8)}.js`;

const lineCount = (code: string): number => code.replace(/\n+$/, '').split('\n').length;

export const codeWindow = (
  { sides, ...data }: Omit<CodeWindowData, 'sides'> & { sides: CodeSide[] },
  code: { file: string; text: string; marked?: string | undefined; language?: string }[],
): string =>
  component(
    'CodeWindow',
    { ...data, sides },
    code
      .map(({ file, text, marked, language }) => fence(language ?? languageOfFile(file), text, { marked }))
      .join('\n\n'),
  );

const sideOf = (example: Example, side: Side, files: CodeFile[], runs: boolean): CodeSide => ({
  name: side.name,
  label: SIDE_LABELS[side.name] ?? side.name,
  files,
  ...(runs && side.module
    ? {
        ...(side.site ? { frame: `/x/${example.id}/` } : { module: moduleAddress(example, side) }),
        gzip: side.module.gzip,
      }
    : {}),
  ...(side.diagnostics.length > 0
    ? {
        diagnostics: side.diagnostics.map(({ severity, code, message, file, line, column, sourceLine, fix }) => ({
          severity,
          code,
          message,
          file,
          line,
          column,
          sourceLine: sourceLine ?? null,
          fix: fix ?? null,
        })),
      }
    : {}),
});

/** An example with everything it has, or its code alone */
export const exampleWindow = (example: Example, { codeOnly = false, wrapped = false } = {}): string => {
  const { id, meta } = example;
  const kind = codeOnly ? 'static' : meta.kind;
  const sides = codeOnly ? example.sides.slice(-1) : example.sides;
  const files = sides.map((side) =>
    Object.entries(side.files).map(([name, text]): CodeFile => ({ name, lines: lineCount(text) })),
  );
  if ((kind === 'change' || kind === 'error') && sides.length > 1) {
    for (const after of files[1]!) {
      const before = files[0]!.find(({ name }) => name === after.name);
      if (!before) continue;
      const { removed, added } = changedLines(sides[0]!.files[after.name]!, sides[1]!.files[after.name]!);
      if (removed.size > 0) before.removed = [...removed];
      if (added.size > 0) after.added = [...added];
    }
  }
  return codeWindow(
    {
      id,
      anchor: `example-${id}`,
      kind,
      title: meta.title,
      sides: sides.map((side, at) => sideOf(example, side, files[at]!, !codeOnly)),
      ...(meta.run ? { run: meta.run } : {}),
      ...(meta.height ? { height: meta.height } : {}),
      ...(wrapped ? { wrapped } : {}),
      shared: kind !== 'static' && !hasTexts(example),
    },
    sides.flatMap((side) =>
      Object.entries(side.files).map(([file, text], at) => ({
        file,
        text,
        marked: at === 0 && side === example.sides.at(-1) ? meta.mark : undefined,
      })),
    ),
  );
};

/** A component beside what the build makes of it */
export const compiledWindow = async (example: Example): Promise<string> => {
  const side = example.sides.at(-1)!;
  const [[file, text]] = Object.entries(side.files) as [[string, string]];
  const output = await compiledOutput(example, side);
  const outputFile = file.replace(/\.ts$/, '.js');
  return codeWindow(
    {
      id: `compiled-${example.id}`,
      kind: 'compiled',
      title: example.meta.title,
      sides: [
        { name: 'source', label: 'You write', files: [{ name: file, lines: lineCount(text) }] },
        { name: 'output', label: 'The build writes', files: [{ name: outputFile, lines: lineCount(output) }] },
      ],
    },
    [
      { file, text },
      { file: outputFile, text: output },
    ],
  );
};

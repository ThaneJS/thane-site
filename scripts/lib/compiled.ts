/** What the build makes of a component, as code that can be read: it runs the playground's compiler here */
import { format } from 'prettier';
import type { Compile, Completion, Description } from '../../src/playground/compiler/contract.js';
import type { Example, Side } from './examples.js';
import { SITE, WORK, cached, compilerHash, hash, write } from './paths.js';

interface Compiler {
  load: (wasm: ArrayBuffer, files: Record<string, string>) => Promise<void>;
  compile: Compile;
  complete: (file: string, text: string, position: number, trigger?: string) => Completion[];
  describe: (file: string, text: string, position: number) => Description | null;
}
let loading: Promise<Compiler> | undefined;

/** The playground's compiler, loaded once */
export const playgroundCompiler = (): Promise<Compiler> =>
  (loading ??= (async () => {
    const { bundleModule, packageFiles } = await import('../../src/playground/compiler/build.js');
    const file = `${WORK}/compiler/in-bun.js`;
    write(file, await bundleModule('in-bun.ts', false));
    const made = (await import(file)) as Compiler;
    const wasm = await Bun.file(`${SITE}/node_modules/@typescript/typescript-wasip1-wasm/lib/tsc.wasm`).arrayBuffer();
    await made.load(wasm, packageFiles());
    return made;
  })());

export const compiledOutput = async (example: Example, side: Side): Promise<string> => {
  const [first = ''] = Object.keys(side.files);
  return cached(`compiled-${example.id}`, hash(compilerHash, JSON.stringify(side.files), 'v2'), async () => {
    const { compile } = await playgroundCompiler();
    const files = Object.fromEntries(Object.entries(side.files).map(([name, text]) => [`src/${name}`, text]));
    const result = await compile(files, { entry: `src/${first}`, minify: false });
    const output = result.compiled[`src/${first}`];
    if (!result.ok || !output) {
      throw new Error(
        `content/examples/snippets/${example.id} does not compile: ${result.diagnostics.map((one) => one.message).join('; ')}`,
      );
    }
    return (
      await format(output, { parser: 'typescript', singleQuote: true, printWidth: 100, trailingComma: 'all' })
    ).trim();
  });
};

/**
 * The compiler's worker. A message is `{ id, ask, … }`, and its answer `{ id, value }` or `{ id, error }`. While the
 * compiler loads it tells how far it is: `{ progress }`, in bytes.
 */
import { compile } from './compile.js';
import { complete, definition, describe } from './language.js';
import { loadTypeScript, typeScriptMemory } from './typescript-host.js';
import { writeFileSync } from './shims/fs.js';
import type { Ask, CompileResult, Shipped } from './contract.js';

const post = (message: unknown): void => (globalThis as unknown as Worker).postMessage(message);

/** The WebAssembly file, compiled as it arrives, with its progress told */
const fetchTypeScript = async (url: string): Promise<WebAssembly.Module> => {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`The compiler could not be loaded: ${response.status}`);
  let bytes = 0;
  let told = 0;
  const counted = response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes - told > 500_000) {
          told = bytes;
          post({ progress: bytes });
        }
        controller.enqueue(chunk);
      },
    }),
  );
  // The file is stored compressed, as some hosts take no file above 25 MB
  const unpacked = counted.pipeThrough(new DecompressionStream('gzip') as TransformStream<Uint8Array, Uint8Array>);
  return WebAssembly.compileStreaming(new Response(unpacked, { headers: { 'Content-Type': 'application/wasm' } }));
};

const gzipped = async (text: string): Promise<number> => {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  return (await new Response(stream).arrayBuffer()).byteLength;
};

const ship = async (files: Record<string, string>): Promise<Shipped | null> => {
  const [read, short] = [await compile(files), await compile(files, { minify: true })];
  if (!read.ok || !short.ok) return null;
  const code = Object.values(short.modules).join('\n');
  return { code: read.compiled, bytes: new Blob([code]).size, gzip: await gzipped(code) };
};

const withMemory = (result: CompileResult): CompileResult => ({
  ...result,
  stats: { ...result.stats, memory: typeScriptMemory() },
});

const answer = async (message: Ask): Promise<unknown> => {
  switch (message.ask) {
    case 'load':
      for (const [path, text] of Object.entries(message.files)) writeFileSync(path, text);
      await loadTypeScript(await fetchTypeScript(message.typescript));
      return true;
    case 'compile':
      return withMemory(await compile(message.files, message.options));
    case 'ship':
      return ship(message.files);
    case 'complete':
      return complete(message.file, message.text, message.position, message.trigger);
    case 'describe':
      return describe(message.file, message.text, message.position);
    case 'definition':
      return definition(message.file, message.text, message.position);
  }
};

// One question at a time: the compiler's files and its program are one state
let last: Promise<unknown> = Promise.resolve();
addEventListener('message', ({ data }: MessageEvent<Ask & { id: number }>) => {
  last = last.then(async () => {
    try {
      post({ id: data.id, value: await answer(data) });
    } catch (error) {
      post({ id: data.id, error: error instanceof Error ? error.message : String(error) });
    }
  });
});

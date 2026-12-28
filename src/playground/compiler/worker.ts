/** The compiler's worker. A message is `{ id, ask, … }`, and its answer `{ id, value }` or `{ id, error }` */
import { compile } from './compile.js';
import { complete, definition, describe } from './language.js';
import { writeFileSync } from './shims/fs.js';
import type { Ask, Shipped } from './contract.js';

const post = (message: unknown): void => (globalThis as unknown as Worker).postMessage(message);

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

const answer = async (message: Ask): Promise<unknown> => {
  switch (message.ask) {
    case 'load':
      for (const [path, text] of Object.entries(message.files)) writeFileSync(path, text);
      return true;
    case 'compile':
      return compile(message.files, message.options);
    case 'ship':
      return ship(message.files);
    case 'complete':
      return complete(message.file, message.text, message.position);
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

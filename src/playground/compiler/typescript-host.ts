/**
 * TypeScript 7 in the worker: the `wasip1/wasm` build that Microsoft publishes for the version Thane builds with.
 *
 * `typescript/wasm` answers the same API as the native program does, in this thread. So the compiler asks its
 * questions as it does under Bun. Two things differ, and `build.ts` puts them into Thane's one TypeScript module:
 * how the API is started (`startTypeScript`), and that a program stands on the one before it (`changedFiles`), which
 * makes a rebuild a matter of milliseconds.
 */
import { API } from 'typescript/sync';
import { WasmTransport, instantiateWasm, type WasmReactorInstance } from 'typescript/wasm';
import { listen } from './shims/fs.js';

let instance: WasmReactorInstance | undefined;
let transport: WasmTransport | undefined;
const written = new Map<string, string>();
/** The files that TypeScript has seen, and those that were written or removed since */
let seen = new Set<string>();
let touched = new Set<string>();

listen((path, text) => {
  touched.add(path);
  if (text === null) {
    written.delete(path);
    transport?.removeFile(path);
  } else {
    written.set(path, text);
    transport?.setFile(path, text);
  }
});

export const loadTypeScript = async (module: WebAssembly.Module): Promise<void> => {
  instance = await instantiateWasm(module as never);
};

/** Starts the API on the reactor, with the files written so far */
export const startTypeScript = (): API => {
  if (!instance) throw new Error('TypeScript is not loaded');
  transport = new WasmTransport({ instance, cwd: '/app', useCaseSensitiveFileNames: true });
  for (const [path, text] of written) transport.setFile(path, text);
  return new API({ transport } as unknown as ConstructorParameters<typeof API>[0]);
};

/** How much memory TypeScript holds, in bytes */
export const typeScriptMemory = (): number =>
  (instance as unknown as { exports: { memory: WebAssembly.Memory } } | undefined)?.exports.memory.buffer.byteLength ??
  0;

/**
 * What happened to the files since the last program was made. An import that found nothing is looked up again only when
 * the file is said to be new.
 */
export const changedFiles = (): { created: string[]; changed: string[]; deleted: string[] } => {
  const paths = [...touched];
  const result = {
    created: paths.filter((path) => written.has(path) && !seen.has(path)),
    changed: paths.filter((path) => written.has(path) && seen.has(path)),
    deleted: paths.filter((path) => !written.has(path) && seen.has(path)),
  };
  touched = new Set();
  seen = new Set(written.keys());
  return result;
};

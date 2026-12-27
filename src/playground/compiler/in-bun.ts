/** The compiler of the playground, for the site's own build: loaded once, from the packages on disk */
import { writeFileSync } from './shims/fs.js';
import { loadTypeScript } from './typescript-host.js';

export const load = async (wasm: ArrayBuffer, files: Record<string, string>): Promise<void> => {
  for (const [path, text] of Object.entries(files)) writeFileSync(path, text);
  await loadTypeScript(await WebAssembly.compile(wasm));
};
export { compile } from './compile.js';
export { complete, describe } from './language.js';

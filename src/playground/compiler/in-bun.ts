/** The compiler of the playground, for the site's own build: loaded once, from the packages on disk */
import { writeFileSync } from './shims/fs.js';

export const load = (files: Record<string, string>): void => {
  for (const [path, text] of Object.entries(files)) writeFileSync(path, text);
};
export { compile } from './compile.js';
export { complete, describe } from './language.js';

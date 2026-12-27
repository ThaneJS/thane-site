/** What else the compiler imports of Node's modules, for a worker */
import { basename } from './path.js';

const PACKAGE = '/app/node_modules/thane';

/**
 * The path of a file of the `thane` package. The compiler asks for its own place (`import.meta.url`), which here is
 * the worker's address, and for files beside it (`client.d.ts`).
 */
export const fileURLToPath = (url: string | URL): string => {
  const { pathname } = new URL(url);
  return pathname.endsWith('.js') ? `${PACKAGE}/dist/compiler/plugins/a/b.js` : `${PACKAGE}/${basename(pathname)}`;
};
export const pathToFileURL = (path: string): URL => new URL(`file://${path}`);

export const createRequire = () => ({
  resolve: (specifier: string): string => {
    throw new Error(`Cannot find module '${specifier}'`);
  },
});

export default {};

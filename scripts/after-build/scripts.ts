/** The scripts of a build: what each page and each part of a page loads, and what that weighs */
import { readFileSync, readdirSync } from 'node:fs';
import { DIST } from '../../src/build/paths.js';

export interface Scripts {
  /** The names of all of them. Each name carries the hash of what is in it */
  all: string[];
  /** The gzipped size of some files with everything they import, in bytes */
  weigh: (files: Iterable<string>) => number;
  /** The file of a module that is loaded on demand, by the start of its name: `Chart` */
  chunk: (name: string) => string;
  /** What a page's HTML starts with */
  startOf: (html: string) => string[];
}

export const readScripts = (): Scripts => {
  const sizes = new Map<string, number>();
  const imports = new Map<string, string[]>();
  for (const name of readdirSync(DIST).filter((one) => one.endsWith('.js'))) {
    const code = readFileSync(`${DIST}/${name}`);
    sizes.set(name, Bun.gzipSync(code, { level: 9 }).length);
    // `import"./a.js"` and `from"./a.js"`, and not `import("./a.js")`, which is loaded later
    imports.set(
      name,
      [...code.toString().matchAll(/(?:from|import)\s*"\.\/([\w.-]+\.js)"/g)].map((match) => match[1]!),
    );
  }
  const all = (files: Iterable<string>): Set<string> => {
    const seen = new Set<string>();
    const visit = (file: string): void => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const one of imports.get(file) ?? []) visit(one);
    };
    for (const file of files) visit(file);
    return seen;
  };
  return {
    all: [...sizes.keys()].sort(),
    weigh: (files) => [...all(files)].reduce((sum, file) => sum + (sizes.get(file) ?? 0), 0),
    chunk: (name) => {
      const found = [...sizes.keys()].find((file) => file.startsWith(`${name}-`));
      if (!found) throw new Error(`The build has no script ${name}`);
      return found;
    },
    startOf: (html) =>
      [...html.matchAll(/<(?:link rel="modulepreload" href|script type="module" src)="\/([\w.-]+\.js)"/g)].map(
        (match) => match[1]!,
      ),
  };
};

/** The public exports of Thane, from the declarations the package ships: each with its signature, its comment and its place */
import { existsSync, readdirSync } from 'node:fs';
import { site } from '../../site.config.js';
import { THANE, THANE_TEXTS, kebab, read, readJson, thanePackage } from './paths.js';

export interface ApiEntry {
  name: string;
  module: 'thane' | 'thane/router';
  kind: 'value' | 'type';
  signature: string;
  /** The first sentence of its doc comment, and all of it */
  summary: string;
  comment: string;
  path: string;
  source: string;
  /** The file of Thane's repository it is written in */
  declaredIn: string;
}

const declarations = new Map<string, string>();
for (const name of readdirSync(`${THANE}/dist/runtime`)) {
  if (name.endsWith('.d.ts')) declarations.set(name, read(`${THANE}/dist/runtime/${name}`));
}

const exportsOf = (file: string): { name: string; type: boolean }[] => {
  const found: { name: string; type: boolean }[] = [];
  for (const [, type, names = ''] of declarations.get(file)!.matchAll(/export (type )?\{([^}]*)\}/g)) {
    for (const part of names.split(',')) {
      const match = /^\s*(type\s+)?(\w+)(?:\s+as\s+(\w+))?\s*$/.exec(part);
      if (match) found.push({ name: match[3] ?? match[2]!, type: Boolean(type ?? match[1]) });
    }
  }
  for (const [, kind, name = ''] of declarations
    .get(file)!
    .matchAll(/^export (?:declare )?(const|function|interface|type|class) (\w+)/gm)) {
    found.push({ name, type: kind === 'interface' || kind === 'type' });
  }
  return found;
};

/** The end of a declaration that starts at `start`: its `;` or `}` outside every bracket */
const endOf = (text: string, start: number, block: boolean): number => {
  let depth = 0;
  for (let at = start; at < text.length; at++) {
    const char = text[at]!;
    if (text.startsWith('/*', at)) at = text.indexOf('*/', at) + 1;
    else if (char === '"' || char === "'") at = text.indexOf(char, at + 1);
    else if ('([{'.includes(char) || (char === '<' && /[\w<, ]/.test(text[at + 1] ?? ''))) depth++;
    else if (')]}'.includes(char) || (char === '>' && text[at - 1] !== '=')) {
      depth--;
      if (block && depth === 0 && char === '}') return at + 1;
    } else if (!block && char === ';' && depth <= 0) return at + 1;
  }
  return text.length;
};

const find = (name: string): { file: string; signature: string; comment: string } | undefined => {
  for (const [file, text] of declarations) {
    const pattern = new RegExp(`^export (?:declare )?(?:const|function|interface|type|class|let) ${name}\\b`, 'gm');
    const signatures: string[] = [];
    let comment = '';
    for (const match of text.matchAll(pattern)) {
      const block = /\binterface|class\b/.test(match[0]);
      signatures.push(text.slice(match.index, endOf(text, match.index, block)).replace(/^export (declare )?/, ''));
      const before = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*$/.exec(text.slice(0, match.index));
      if (before && !comment) {
        comment = before[1]!
          .split('\n')
          .map((line) => line.replace(/^\s*\* ?/, ''))
          .join('\n')
          .trim();
      }
    }
    if (signatures.length > 0) return { file, signature: signatures.join('\n'), comment };
  }
  return undefined;
};

/** The file of Thane's repository that a declaration is written in */
const declaredIn = (file: string): string => `src/runtime/${file.replace(/\.d\.ts$/, '.ts')}`;

const places = `${THANE_TEXTS}/source.json`;
/** The lines, as `refresh/thane.ts` found them */
export const sourceLines: { version: string; lines: Record<string, number> } = existsSync(places)
  ? readJson(places)
  : { version: '', lines: {} };

export const apiEntries: ApiEntry[] = (
  [
    ['index.d.ts', 'thane'],
    ['router-exports.d.ts', 'thane/router'],
  ] as const
).flatMap(([file, module]) =>
  exportsOf(file).map(({ name, type }): ApiEntry => {
    const found = find(name);
    if (!found) throw new Error(`${module} exports ${name}, and no declaration of it was found`);
    const comment = found.comment.replace(/@\w+[\s\S]*$/, '').trim();
    return {
      name,
      module,
      kind: type ? 'type' : 'value',
      signature: found.signature,
      summary: comment.replace(/\s+/g, ' ').split(/(?<=[.:]) (?=[A-Z`])/)[0] ?? '',
      comment,
      path: `/docs/reference/${kebab(name)}`,
      declaredIn: declaredIn(found.file),
      source: `${site.repository}/blob/${thanePackage.version}/${declaredIn(found.file)}${sourceLines.lines[name] ? `#L${sourceLines.lines[name]}` : ''}`,
    };
  }),
);

export const apiEntry = (name: string): ApiEntry | undefined => apiEntries.find((one) => one.name === name);

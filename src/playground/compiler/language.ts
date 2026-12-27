/**
 * What the editor asks of TypeScript as someone types: completions, the type of a name, and where it is declared.
 * The program is the project's as last written, with the open file as it stands in the editor.
 */
import { askTypeScript } from 'thane-compiler/typescript.js';
import { SymbolFlags, type Program } from 'typescript/sync';
import * as ts from 'typescript/ast';
import { changedFiles } from './typescript-host.js';
import { filesBelow, writeFileSync } from './shims/fs.js';
import type { Completion, Description, Place } from './contract.js';

const OPTIONS = {
  target: 99,
  module: 99,
  moduleResolution: 100,
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  lib: ['lib.esnext.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
};

let release: (() => void) | undefined;

const withProgram = <T>(file: string, text: string, use: (program: Program) => T): T => {
  const path = `/app/${file}`;
  writeFileSync(path, text);
  return askTypeScript((api) => {
    const roots = filesBelow('/app').filter((name) => /\.ts$/.test(name) && !name.includes('/node_modules/'));
    const snapshot = api.createSnapshot({
      createPrograms: [{ rootFiles: roots, compilerOptions: OPTIONS as never }],
      fileNotifications: changedFiles(),
      // Without this, a name that could be imported is answered with an error, after which TypeScript is started anew
      userPreferences: { includeCompletionsForModuleExports: false },
    } as never);
    // The one before is let go after the next was made from it: that is what keeps this quick
    const before = release;
    release = () => snapshot.dispose();
    try {
      before?.();
    } catch {
      // It was of a TypeScript that has stopped since
    }
    return use((snapshot as unknown as { operation: { createdPrograms: [Program] } }).operation.createdPrograms[0]);
  });
};

export const complete = (file: string, text: string, position: number, trigger?: string): Completion[] =>
  withProgram(file, text, (program) => {
    const found = program
      .getProject()
      .languageService.getCompletionsAtPosition(`/app/${file}`, position, trigger ? { triggerCharacter: trigger } : {});
    return (found?.entries ?? []).slice(0, 400).map((entry) => ({
      name: entry.name,
      kind: entry.kind,
      detail: entry.detail,
      insert: entry.insertText,
      sort: entry.sortText,
    }));
  });

/** The innermost name at a position */
const nameAt = (source: ts.SourceFile, position: number): ts.Node | undefined => {
  let found: ts.Node | undefined;
  const visit = (node: ts.Node): void => {
    if (node.getStart(source) > position || node.end < position) return;
    if (ts.isIdentifier(node)) found = node;
    node.forEachChild(visit);
  };
  visit(source);
  return found;
};

export const describe = (file: string, text: string, position: number): Description | null =>
  withProgram(file, text, (program) => {
    const source = program.getSourceFile(`/app/${file}`);
    const node = source && nameAt(source, position);
    if (!node) return null;
    const { checker } = program.getProject();
    const type = checker.getTypeAtLocation(node);
    return {
      from: node.getStart(source),
      to: node.end,
      text: `${node.getText(source)}: ${checker.typeToString(type, node)}`,
    };
  });

export const definition = (file: string, text: string, position: number): Place | null =>
  withProgram(file, text, (program) => {
    const source = program.getSourceFile(`/app/${file}`);
    const node = source && nameAt(source, position);
    if (!node) return null;
    const project = program.getProject();
    let symbol = project.checker.getSymbolAtLocation(node);
    if (symbol && symbol.flags & SymbolFlags.Alias) symbol = project.checker.getAliasedSymbol(symbol);
    const declared = symbol?.valueDeclaration?.resolve(project) ?? symbol?.declarations[0]?.resolve(project);
    const where = declared?.getSourceFile();
    if (!declared || !where || !where.fileName.startsWith('/app/') || where.fileName.includes('/node_modules/'))
      return null;
    const name = (declared as { name?: ts.Node }).name ?? declared;
    return { file: where.fileName.slice('/app/'.length), position: name.getStart(where) };
  });

import type * as ts from 'typescript-6';

/** What TypeScript has and does not declare, as far as it is used here */
declare module 'typescript-6' {
  interface Constructor {
    new (kind: ts.SyntaxKind, pos: number, end: number): ts.Node;
    prototype: object;
  }
  const objectAllocator: Record<
    | 'getNodeConstructor'
    | 'getTokenConstructor'
    | 'getIdentifierConstructor'
    | 'getPrivateIdentifierConstructor'
    | 'getSourceFileConstructor',
    () => Constructor
  >;
  function getSourceFileOfNode(node: ts.Node): ts.SourceFile;
  function getTokenPosOfNode(node: ts.Node, file: ts.SourceFile, withDocs?: boolean): number;
  function isTokenKind(kind: ts.SyntaxKind): boolean;
  function getLineStarts(file: ts.SourceFile): readonly number[];
  function matchFiles(
    path: string,
    extensions: readonly string[] | undefined,
    excludes: readonly string[] | undefined,
    includes: readonly string[] | undefined,
    caseSensitive: boolean,
    currentDirectory: string,
    depth: number | undefined,
    entries: (path: string) => { files: readonly string[]; directories: readonly string[] },
    realpath: (path: string) => string,
  ): string[];
  interface SourceFile {
    path: ts.Path;
  }
  interface Program {
    getSourceFileByPath(path: ts.Path): ts.SourceFile | undefined;
  }
  interface CompilerOptions {
    suppressOutputPathCheck?: boolean;
  }
}

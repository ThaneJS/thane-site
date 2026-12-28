/**
 * What Thane's compiler asks of TypeScript, answered by TypeScript 6 in this thread (`cut.ts` says why). It takes the
 * place of Thane's one module that runs TypeScript (`dist/compiler/typescript.js`) and has all it exports. The shapes
 * are those of TypeScript 7: a diagnostic names its file and its lines, and a declaration is a handle to be resolved.
 *
 * A syntax tree is TypeScript 6's own. The methods its nodes have in an editor come from the editor services, which are
 * cut: the few that are used are given here.
 */
import * as ts from 'typescript-6';
import { entriesOf, filesBelow, textOf } from '../shims/fs.js';

const ROOT = '/app';
/** The declarations of the language and the browser are files here too */
export const LIBRARIES = '/typescript';

const sourceOf = (node: ts.Node): ts.SourceFile => ts.getSourceFileOfNode(node);
const METHODS = {
  getSourceFile(this: ts.Node) {
    return sourceOf(this);
  },
  getStart(this: ts.Node, file?: ts.SourceFile, withDocs?: boolean) {
    return ts.getTokenPosOfNode(this, file ?? sourceOf(this), withDocs);
  },
  getEnd(this: ts.Node) {
    return this.end;
  },
  getText(this: ts.Node, file: ts.SourceFile = sourceOf(this)) {
    return file.text.slice(ts.getTokenPosOfNode(this, file), this.end);
  },
  getFullText(this: ts.Node, file: ts.SourceFile = sourceOf(this)) {
    return file.text.slice(this.pos, this.end);
  },
  forEachChild<T>(
    this: ts.Node,
    visit: (node: ts.Node) => T | undefined,
    visitAll?: (nodes: unknown) => T | undefined,
  ) {
    return ts.forEachChild(this, visit, visitAll as never);
  },
  getModifiers(this: ts.HasModifiers) {
    return ts.getModifiers(this);
  },
  /** What a node is made of, in its order: its parts, and the words and signs between them */
  getChildren(this: ts.Node, file: ts.SourceFile = sourceOf(this)) {
    const children: ts.Node[] = [];
    if (ts.isTokenKind(this.kind)) return children;
    const Token = ts.objectAllocator.getTokenConstructor();
    let last = this.pos;
    const upTo = (end: number): void => {
      if (last >= end) return;
      const scanner = ts.createScanner(ts.ScriptTarget.ESNext, true, ts.LanguageVariant.Standard, file.text);
      scanner.resetTokenState(last);
      while (last < end) {
        const kind = scanner.scan();
        if (scanner.getTokenEnd() > end || kind === ts.SyntaxKind.EndOfFileToken) return;
        children.push(Object.assign(new Token(kind, last, scanner.getTokenEnd()), { parent: this }));
        last = scanner.getTokenEnd();
      }
    };
    ts.forEachChild(this, (child) => {
      upTo(child.pos);
      children.push(child);
      last = child.end;
    });
    upTo(this.end);
    return children;
  },
  getLineStarts(this: ts.SourceFile) {
    return ts.getLineStarts(this);
  },
  getLineAndCharacterOfPosition(this: ts.SourceFile, position: number) {
    return ts.getLineAndCharacterOfPosition(this, position);
  },
} satisfies Record<string, (this: never, ...args: never[]) => unknown>;

/** A private name is made as any other node is, and of nodes only the names have their text worked out */
const Node = ts.objectAllocator.getNodeConstructor();
class PrivateName extends Node {}
ts.objectAllocator.getPrivateIdentifierConstructor = () => PrivateName;
const Name = ts.objectAllocator.getIdentifierConstructor();
for (const { prototype } of [Node, ts.objectAllocator.getTokenConstructor(), Name]) Object.assign(prototype, METHODS);
for (const { prototype } of [Name, PrivateName]) {
  Object.defineProperty(prototype, 'text', {
    get(this: ts.Identifier) {
      return ts.idText(this);
    },
  });
}

export const slashes = (file: string): string => file;
export const canonicalName = (file: string): string => file;

export const parse = (fileName: string, text: string): ts.SourceFile =>
  ts.createSourceFile(
    fileName,
    text,
    { languageVersion: ts.ScriptTarget.ESNext, jsDocParsingMode: ts.JSDocParsingMode.ParseNone },
    true,
  );

const expressions = new Map<string, ts.SourceFile>();
/** The syntax tree of an expression, read in parentheses: a position in it is one more than in the expression */
export const parseExpression = (expression: string): ts.SourceFile => {
  let tree = expressions.get(expression);
  if (!tree) {
    if (expressions.size >= 5000) expressions.clear();
    tree = parse('expression.ts', `(${expression})`);
    expressions.set(expression, tree);
  }
  return tree;
};

/** A diagnostic as TypeScript 7 gives one */
export interface Diagnostic {
  code: number;
  category: ts.DiagnosticCategory;
  text: string;
  messageChain?: Diagnostic[] | undefined;
  fileName?: string | undefined;
  pos: number;
  end: number;
  startPosition?: ts.LineAndCharacter | undefined;
  endPosition?: ts.LineAndCharacter | undefined;
  sourceLines?: { line: number; text: string }[];
  relatedInformation?: Diagnostic[] | undefined;
}

const withChain = ({ code, category, messageText, next }: ts.DiagnosticMessageChain): Diagnostic => ({
  code,
  category,
  text: messageText,
  messageChain: next?.map(withChain),
  pos: 0,
  end: 0,
});

const toDiagnostic = (one: ts.Diagnostic | ts.DiagnosticRelatedInformation): Diagnostic => {
  const { file, start = 0, length = 0, code, category, messageText } = one;
  const message = typeof messageText === 'string' ? { text: messageText } : withChain(messageText);
  return {
    ...message,
    code,
    category,
    fileName: file?.fileName,
    pos: start,
    end: start + length,
    startPosition: file && ts.getLineAndCharacterOfPosition(file, start),
    endPosition: file && ts.getLineAndCharacterOfPosition(file, start + length),
    relatedInformation: 'relatedInformation' in one ? one.relatedInformation?.map(toDiagnostic) : undefined,
  };
};

export const flattenDiagnosticMessage = ({ text, messageChain }: Diagnostic, newLine: string, level = 0): string =>
  (level > 0 ? newLine + '  '.repeat(level) : '') +
  text +
  (messageChain ?? []).map((inner) => flattenDiagnosticMessage(inner, newLine, level + 1)).join('');

/** The playground shows its diagnostics itself: a build here prints none */
export const formatDiagnosticsWithColorAndContext = (): string => '';

const isFile = (path: string): boolean => textOf(path) !== undefined;

const configHost: ts.ParseConfigFileHost = {
  useCaseSensitiveFileNames: true,
  getCurrentDirectory: () => ROOT,
  fileExists: isFile,
  readFile: textOf,
  onUnRecoverableConfigFileDiagnostic: () => undefined,
  readDirectory: (path, extensions, excludes, includes, depth) =>
    ts.matchFiles(
      path,
      extensions,
      excludes,
      includes,
      true,
      ROOT,
      depth,
      (folder) => entriesOf(folder) ?? { files: [], directories: [] },
      (name) => name,
    ),
};

export const readConfigFile = (file: string): { config?: unknown; error?: Diagnostic } => {
  const { config, error } = ts.readConfigFile(file, textOf);
  return { config, ...(error && { error: toDiagnostic(error) }) };
};

export const parseConfigFile = (
  file: string,
): { fileNames: string[]; options: ts.CompilerOptions; errors: Diagnostic[] } => {
  const source = ts.readJsonConfigFile(file, textOf);
  const { fileNames, options, errors } = ts.parseJsonSourceFileConfigFileContent(
    source,
    configHost,
    file.slice(0, file.lastIndexOf('/')) || '/',
    undefined,
    file,
  );
  return { fileNames, options, errors: errors.map(toDiagnostic) };
};

const moduleHost: ts.ModuleResolutionHost = {
  fileExists: isFile,
  readFile: textOf,
  directoryExists: (path) => entriesOf(path) !== undefined,
  getCurrentDirectory: () => ROOT,
  useCaseSensitiveFileNames: true,
};

export const createModuleResolver = (options: ts.CompilerOptions) => ({
  resolveModuleName: (specifier: string, folder: string) =>
    ts.resolveModuleName(specifier, `${folder}/importer.ts`, options, moduleHost),
  [Symbol.dispose]: (): void => undefined,
});

/**
 * Each file as it was parsed last. A library is parsed once; a file of the project again when its text is another one,
 * which is how a program knows what it can take from the one before it.
 */
const parsed = new Map<string, ts.SourceFile>();
const sourceFile = (fileName: string, text: string, target: ts.CreateSourceFileOptions): ts.SourceFile => {
  const known = parsed.get(fileName);
  if (known?.text === text) return known;
  const file = ts.createSourceFile(fileName, text, target);
  // The program asks for a version, and compares it with that of the file it had
  (file as { version?: string }).version = String(++versions);
  parsed.set(fileName, file);
  return file;
};
let versions = 0;

let before: ts.Program | undefined;
const programOf = (rootNames: readonly string[], options: ts.CompilerOptions, files: ReadonlyMap<string, string>) => {
  const read = (name: string): string | undefined => files.get(name) ?? textOf(name);
  // The order of the types in a message is that of TypeScript 7
  const settings = { ...options, types: [], skipLibCheck: true, noEmit: true, stableTypeOrdering: true };
  const program = ts.createProgram({
    rootNames,
    options: settings,
    ...(before && { oldProgram: before }),
    host: {
      ...moduleHost,
      fileExists: (name) => read(name) !== undefined,
      readFile: read,
      getSourceFile: (name, target) => {
        const text = read(name);
        const how = typeof target === 'object' ? target : { languageVersion: target };
        return text === undefined
          ? undefined
          : sourceFile(name, text, { ...how, jsDocParsingMode: ts.JSDocParsingMode.ParseNone });
      },
      getDefaultLibFileName: ts.getDefaultLibFileName,
      getDefaultLibLocation: () => LIBRARIES,
      getCanonicalFileName: canonicalName,
      getNewLine: () => '\n',
      useCaseSensitiveFileNames: () => true,
      getCurrentDirectory: () => ROOT,
      writeFile: () => undefined,
    },
  });
  before = program;
  return program;
};

/** One view for each thing: what is asked for twice is the same object, and can be compared and kept as one */
const views = <T extends object, V>(make: (thing: T) => V): ((thing: T) => V) => {
  const known = new WeakMap<T, { view: V }>();
  return (thing) => {
    let held = known.get(thing);
    if (!held) known.set(thing, (held = { view: make(thing) }));
    return held.view;
  };
};
const orUndefined =
  <T, V>(view: (thing: T) => V) =>
  (thing: T | undefined): V | undefined =>
    thing === undefined ? undefined : view(thing);

const handleOf = views((node: ts.Node) => ({ path: sourceOf(node)?.path ?? '', resolve: () => node }));

const viewsOf = (program: ts.Program) => {
  const checker = program.getTypeChecker();
  const symbols = new WeakMap<object, ts.Symbol>();
  const types = new WeakMap<object, ts.Type>();
  const signatures = new WeakMap<object, ts.Signature>();

  const symbolView = views((symbol: ts.Symbol) => {
    const view = {
      flags: symbol.flags,
      escapedName: symbol.escapedName,
      name: ts.symbolName(symbol),
      declarations: (symbol.declarations ?? []).map(handleOf),
      valueDeclaration: symbol.valueDeclaration && handleOf(symbol.valueDeclaration),
    };
    symbols.set(view, symbol);
    return view;
  });
  type SymbolView = ReturnType<typeof symbolView>;
  const signatureView = views((signature: ts.Signature) => {
    const view = { declaration: signature.declaration && handleOf(signature.declaration) };
    signatures.set(view, signature);
    return view;
  });
  type SignatureView = ReturnType<typeof signatureView>;
  interface TypeView {
    flags: ts.TypeFlags;
    isUnionType: () => boolean;
    getTypes: () => TypeView[];
    getSymbol: () => SymbolView | undefined;
    getProperties: () => SymbolView[];
    getCallSignatures: () => SignatureView[];
  }
  const typeView: (type: ts.Type) => TypeView = views((type: ts.Type): TypeView => {
    const view: TypeView = {
      flags: type.flags,
      isUnionType: () => (type.flags & ts.TypeFlags.Union) !== 0,
      getTypes: () => (type as ts.UnionOrIntersectionType).types.map(typeView),
      getSymbol: () => orUndefined(symbolView)(type.symbol as ts.Symbol | undefined),
      getProperties: () => checker.getPropertiesOfType(type).map(symbolView),
      getCallSignatures: () => checker.getSignaturesOfType(type, ts.SignatureKind.Call).map(signatureView),
    };
    types.set(view, type);
    return view;
  });
  const symbolOf = (view: object): ts.Symbol => symbols.get(view)!;
  const typeOf = (view: object): ts.Type => types.get(view)!;

  return {
    getSymbolOfSourceFile: (name: string) => {
      const file = program.getSourceFile(name);
      return file && orUndefined(symbolView)(checker.getSymbolAtLocation(file));
    },
    getExportsOfModule: (module: object) => checker.getExportsOfModule(symbolOf(module)).map(symbolView),
    getAliasedSymbol: (symbol: object) => symbolView(checker.getAliasedSymbol(symbolOf(symbol))),
    getSymbolAtLocation: (node: ts.Node) => orUndefined(symbolView)(checker.getSymbolAtLocation(node)),
    getShorthandAssignmentValueSymbol: (node: ts.Node) =>
      orUndefined(symbolView)(checker.getShorthandAssignmentValueSymbol(node)),
    getTypeAtLocation: (node: ts.Node) => typeView(checker.getTypeAtLocation(node)),
    getTypeOfSymbolAtLocation: (symbol: object, node: ts.Node) =>
      typeView(checker.getTypeOfSymbolAtLocation(symbolOf(symbol), node)),
    getPropertyOfType: (type: object, name: string) =>
      orUndefined(symbolView)(checker.getPropertyOfType(typeOf(type), name)),
    getApparentType: (type: object) => typeView(checker.getApparentType(typeOf(type))),
    getNonNullableType: (type: object) => typeView(checker.getNonNullableType(typeOf(type))),
    getReturnTypeOfSignature: (signature: object) =>
      typeView(checker.getReturnTypeOfSignature(signatures.get(signature)!)),
    isArrayType: (type: object) => checker.isArrayType(typeOf(type)),
    isTupleType: (type: object) => checker.isTupleType(typeOf(type)),
  };
};

/** A program over the files in memory, but for those in `files`: each is read as the text it is given there */
export const createProgram = (
  rootNames: readonly string[],
  options: ts.CompilerOptions,
  files: ReadonlyMap<string, string> = new Map(),
) => {
  const own = programOf(rootNames, options, files);
  let project: { checker: ReturnType<typeof viewsOf> } | undefined;
  const metadata = (file: ts.SourceFile | undefined) =>
    file && {
      isFromExternalLibrary: own.isSourceFileFromExternalLibrary(file),
      isDefaultLibrary: own.isSourceFileDefaultLibrary(file),
    };
  const program = {
    own,
    getProject: () => (project ??= { checker: viewsOf(own) }),
    getCompilerOptions: () => own.getCompilerOptions(),
    getRootFileNames: () => own.getRootFileNames(),
    getSourceFileNames: () => own.getSourceFiles().map(({ fileName }) => fileName),
    getSourceFile: (name: string) => own.getSourceFile(name),
    getSourceFileMetadata: (name: string) => metadata(own.getSourceFile(name)),
    getSourceFileMetadataByPath: (path: string) => metadata(own.getSourceFileByPath(path as ts.Path)),
  };
  return { program, end: (): void => undefined };
};

/** "'{0}' is declared but its value is never read." and the like */
const UNUSED = new Set([6133, 6192, 6196, 6198, 6199]);

/** The one name of an import or of a pattern that nothing uses is marked itself, as TypeScript 7 does, and not all of it */
const atItsName = (one: ts.Diagnostic): ts.Diagnostic => {
  const { code, file, start = 0, length = 0, messageText } = one;
  if (code !== 6133 || !file || typeof messageText !== 'string') return one;
  const name = messageText.slice(1, messageText.indexOf("'", 1));
  const at = file.text
    .slice(start, start + length)
    .search(new RegExp(`(?<![\\w$])${name.replaceAll('$', '\\$')}(?![\\w$])`));
  return at === -1 ? one : { ...one, start: start + at, length: name.length };
};

/** What a program finds wrong, once each and in the order of the files, as `tsc` reports it */
export const errorsOf = ({ own }: { own: ts.Program }): Diagnostic[] => {
  const unread = own.getSyntacticDiagnostics();
  const broken = new Set(unread.map(({ file }) => file));
  // In a file that does not parse, the names that are used after the mistake look unused
  const semantic = own
    .getSemanticDiagnostics()
    .filter(({ code, file }) => !UNUSED.has(code) || !broken.has(file as never));
  return [
    ...ts.sortAndDeduplicateDiagnostics([
      ...own.getOptionsDiagnostics(),
      ...unread,
      ...own.getGlobalDiagnostics(),
      ...semantic.map(atItsName),
    ]),
  ].map(toDiagnostic);
};

/** One source by itself, without its types: what `transpileModule` does, which goes with the editor services */
const printed = (fileName: string, text: string) => {
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    verbatimModuleSyntax: true,
    isolatedModules: true,
    noLib: true,
    noResolve: true,
    noCheck: true,
    allowNonTsExtensions: true,
    suppressOutputPathCheck: true,
  };
  const file = ts.createSourceFile(fileName, text, ts.ScriptTarget.ESNext);
  let output = '';
  const program = ts.createProgram([fileName], options, {
    ...moduleHost,
    getSourceFile: (name) => (name === fileName ? file : undefined),
    fileExists: (name) => name === fileName,
    writeFile: (_, code) => void (output = code),
    getDefaultLibFileName: ts.getDefaultLibFileName,
    getCanonicalFileName: canonicalName,
    getNewLine: () => '\n',
    useCaseSensitiveFileNames: () => true,
    getCurrentDirectory: () => '',
  });
  return { program, file, code: () => (program.emit(), output) };
};

export const transpile = (fileName: string, text: string): string => printed(fileName, text).code();

/** The errors a parser finds in a source by itself, such as `const a = ;` */
export const syntaxErrors = (fileName: string, text: string): Diagnostic[] => {
  const { program, file } = printed(fileName, text);
  return program.getSyntacticDiagnostics(file).map(toDiagnostic);
};

/** The project's own sources */
export const projectFiles = (): string[] =>
  filesBelow(ROOT).filter((name) => name.endsWith('.ts') && !name.includes('/node_modules/'));

export const DiagnosticCategory = ts.DiagnosticCategory;
export const ModuleKind = ts.ModuleKind;
export const ModuleResolutionKind = ts.ModuleResolutionKind;
export const ScriptTarget = ts.ScriptTarget;
export const SymbolFlags = ts.SymbolFlags;
export const TypeFlags = ts.TypeFlags;

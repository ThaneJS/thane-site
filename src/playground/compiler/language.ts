/**
 * What the editor asks of TypeScript as someone types: completions, the type of a name, and where it is declared.
 * The program is the project's as last written, with the open file as it stands in the editor.
 */
import * as ts from 'typescript-6';
import { createProgram, projectFiles } from './typescript/standin.js';
import { entriesOf, writeFileSync } from './shims/fs.js';
import { join } from './shims/path.js';
import type { Completion, Completions, Description, Place } from './contract.js';

const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  lib: ['lib.esnext.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
};

/** The open file and its types: `text` is what is read of it, which need not be what the project has */
const open = (file: string, text: string): { source: ts.SourceFile; checker: ts.TypeChecker } => {
  const path = `/app/${file}`;
  const { program } = createProgram([...new Set([path, ...projectFiles()])], OPTIONS, new Map([[path, text]]));
  return { source: program.own.getSourceFile(path)!, checker: program.own.getTypeChecker() };
};

/** The innermost node that holds a position and passes `test` */
const nodeAt = <T extends ts.Node>(
  source: ts.SourceFile,
  position: number,
  test: (node: ts.Node) => node is T,
): T | undefined => {
  let found: T | undefined;
  const visit = (node: ts.Node): void => {
    if (node.getStart(source) > position || node.end < position) return;
    if (test(node)) found = node;
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
};

const KEYWORDS =
  'as async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof interface let new null of return satisfies switch this throw true try type typeof undefined void while'.split(
    ' ',
  );
const TYPE_KEYWORDS =
  'any bigint boolean false infer keyof never null number object readonly string symbol true typeof undefined unknown void'.split(
    ' ',
  );
const SymbolFlags = ts.SymbolFlags;

const kindOf = ({ flags, valueDeclaration }: ts.Symbol): Completion['kind'] => {
  if (flags & SymbolFlags.Method) return 'method';
  if (flags & SymbolFlags.Function) return 'function';
  if (flags & SymbolFlags.Class) return 'class';
  if (flags & SymbolFlags.Interface) return 'interface';
  if (flags & SymbolFlags.Enum) return 'enum';
  if (flags & SymbolFlags.Type) return 'type';
  if (flags & SymbolFlags.Property || flags & SymbolFlags.Accessor) return 'property';
  if (flags & SymbolFlags.Module) return 'namespace';
  return valueDeclaration && ts.getCombinedNodeFlags(valueDeclaration) & ts.NodeFlags.Const ? 'constant' : 'variable';
};

/** Stands where the next word would be: the parser says of a name what it says of no name, which is what it is there */
const PLACEHOLDER = '__here__';

/** The texts a place takes: `'a' | 'b'` */
const textsOf = (type: ts.Type | undefined): string[] => {
  if (!type) return [];
  if (type.flags & ts.TypeFlags.Union) return (type as ts.UnionType).types.flatMap(textsOf);
  return type.flags & ts.TypeFlags.StringLiteral ? [(type as ts.StringLiteralType).value] : [];
};
const nameOf = (symbol: ts.Symbol): string => ts.unescapeLeadingUnderscores(symbol.escapedName);

/**
 * The type that a value is given to: with what the unfinished value says about it, and without, where that is only
 * itself again
 */
const expectedTypes = (checker: ts.TypeChecker, node: ts.Expression): ts.Type[] =>
  [0, ts.ContextFlags.IgnoreNodeInferences]
    .map((flags) => checker.getContextualType(node, flags))
    .filter((type) => type !== undefined);

/** What an object can have where one stands: of `A | B`, what either has */
const keysAt = (checker: ts.TypeChecker, node: ts.ObjectLiteralExpression): ts.Symbol[] => {
  const keys = expectedTypes(checker, node)
    .map((type) => checker.getNonNullableType(type))
    .flatMap((type) => (type.flags & ts.TypeFlags.Union ? (type as ts.UnionType).types : [type]))
    .filter((type) => (type.flags & VALUES) === 0 && !checker.isArrayLikeType(type))
    .flatMap((type) => checker.getPropertiesOfType(checker.getApparentType(type)));
  return [...new Map(keys.map((key) => [key.escapedName, key])).values()];
};
/** What an object is not */
const VALUES = ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.Never;

/** The texts that are expected where one stands: by what it is given to, or by what it is compared with */
const expectedAt = (checker: ts.TypeChecker, node: ts.StringLiteralLike): string[] => {
  const { parent } = node;
  if (ts.isBinaryExpression(parent) && parent.operatorToken.getText().startsWith('=='))
    return textsOf(checker.getTypeAtLocation(parent.left === node ? parent.right : parent.left));
  if (ts.isCaseClause(parent)) return textsOf(checker.getTypeAtLocation(parent.parent.parent.expression));
  // Each way to call it: `addEventListener` takes any text, and lists those it knows in its first signature
  const ofCall = ts.isCallExpression(parent)
    ? checker
        .getCandidateSignaturesForStringLiteralCompletions(parent, node)
        .map((signature) => checker.getParameterType(signature, parent.arguments.indexOf(node)))
        .flatMap((type) => textsOf(checker.getBaseConstraintOfType(type) ?? type))
    : [];
  return ofCall.length > 0 ? ofCall : expectedTypes(checker, node).flatMap(textsOf);
};

/** What an import can name, of the folder that is written so far: `from './shared/…'` */
const modulesIn = (file: string, folder: string): string[] => {
  if (folder === '') return ['thane'];
  if (folder === 'thane/') return ['router'];
  if (!folder.startsWith('.')) return [];
  const { files, directories } = entriesOf(join('/app', file, '..', folder)) ?? { files: [], directories: [] };
  const own = file.slice(file.lastIndexOf('/') + 1);
  return [
    ...files.filter((name) => name.endsWith('.ts') && name !== own).map((name) => name.replace(/\.ts$/, '.js')),
    ...directories,
  ];
};

const isModuleName = ({ parent }: ts.Node): boolean =>
  ts.isImportDeclaration(parent) ||
  ts.isExportDeclaration(parent) ||
  (ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword);

export const complete = (file: string, text: string, position: number): Completions => {
  const word = /[\w$]*$/.exec(text.slice(0, position))![0];
  const start = position - word.length;
  const rest = /^[\w$]*/.exec(text.slice(position))![0].length;
  const asked = open(file, text.slice(0, start) + PLACEHOLDER + text.slice(position + rest));
  const literal = nodeAt(asked.source, start, ts.isStringLiteralLike);
  if (!literal || literal.getStart(asked.source) >= start || literal.end <= start)
    return { from: start, items: itemsAt(asked, start) };

  const { checker, source } = asked;
  const from = literal.getStart(source) + 1;
  const texts = (names: string[], at = from): Completions => ({
    from: at,
    items: names.filter((name) => !name.includes(PLACEHOLDER)).map((name) => ({ name, kind: 'text', near: true })),
  });
  const { parent } = literal;
  if (isModuleName(literal)) {
    const folder = text.slice(from, position).replace(/[^/]*$/, '');
    return texts(modulesIn(file, folder), from + folder.length);
  }
  if (ts.isTaggedTemplateExpression(parent)) return texts([]);
  if (ts.isPropertyAssignment(parent) && parent.name === literal)
    return texts(keysAt(checker, parent.parent).map(nameOf));
  return texts([...new Set(expectedAt(checker, literal))]);
};

/** What can be written at a place in the code, where `PLACEHOLDER` stands */
const itemsAt = ({ source, checker }: ReturnType<typeof open>, start: number): Completion[] => {
  const node = nodeAt(source, start, ts.isIdentifier);
  if (node?.text !== PLACEHOLDER) return [];
  const { parent } = node;

  const listed = (symbols: readonly ts.Symbol[], given: Iterable<string> = []): Completion[] => {
    const left = new Set([PLACEHOLDER, ...given]);
    return symbols
      .filter((symbol) => /^[A-Za-z_$][\w$]*$/.test(nameOf(symbol)) && !left.has(nameOf(symbol)))
      .map((symbol) => ({
        name: nameOf(symbol),
        kind: kindOf(symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol),
        near: symbol.declarations?.some((one) => !one.getSourceFile().isDeclarationFile) ?? false,
      }));
  };
  const asNear = (one: Completion): Completion => ({ ...one, near: true });
  const members = (type: ts.Type, given?: Iterable<string>): Completion[] =>
    listed(checker.getAugmentedPropertiesOfType(checker.getNonNullableType(type)), given).map(asNear);
  const namesOf = (elements: readonly { name?: ts.Node | undefined }[]): string[] =>
    elements.map(({ name }) => name?.getText(source) ?? '');

  if (ts.isPropertyAccessExpression(parent) && parent.name === node)
    return members(checker.getTypeAtLocation(parent.expression));
  if (ts.isQualifiedName(parent) && parent.right === node) {
    const symbol = checker.getSymbolAtLocation(parent.left);
    return symbol ? listed(checker.getExportsOfModule(symbol)) : [];
  }
  if (ts.isImportSpecifier(parent) || ts.isExportSpecifier(parent)) {
    const from = ts.findAncestor(
      parent,
      (one): one is ts.ImportDeclaration | ts.ExportDeclaration =>
        ts.isImportDeclaration(one) || ts.isExportDeclaration(one),
    );
    const module = from?.moduleSpecifier && checker.getSymbolAtLocation(from.moduleSpecifier);
    if (module) {
      const exported = listed(checker.getExportsOfModule(module), namesOf(parent.parent.elements));
      return [...exported.map(asNear), { name: 'type', kind: 'keyword', near: false }];
    }
  }
  if (ts.isBindingElement(parent) && ts.isObjectBindingPattern(parent.parent) && !parent.propertyName)
    return members(checker.getTypeAtLocation(parent.parent), namesOf(parent.parent.elements));
  if (ts.isShorthandPropertyAssignment(parent) || (ts.isPropertyAssignment(parent) && parent.name === node)) {
    const found = listed(keysAt(checker, parent.parent), namesOf(parent.parent.properties)).map(asNear);
    if (found.length > 0) return found;
  }
  // The name of something new
  else if ((parent as { name?: ts.Node }).name === node) return [];

  const inType = ts.isTypeReferenceNode(parent) || ts.isExpressionWithTypeArguments(parent);
  const meaning = inType ? SymbolFlags.Type | SymbolFlags.Namespace : SymbolFlags.Value | SymbolFlags.Namespace;
  const words = (inType ? TYPE_KEYWORDS : KEYWORDS).map((name): Completion => ({ name, kind: 'keyword', near: false }));
  return [...listed(checker.getSymbolsInScope(node, meaning | SymbolFlags.Alias)), ...words];
};

export const describe = (file: string, text: string, position: number): Description | null => {
  const { source, checker } = open(file, text);
  const node = nodeAt(source, position, ts.isIdentifier);
  if (!node) return null;
  const type = checker.typeToString(checker.getTypeAtLocation(node), node);
  return { from: node.getStart(source), to: node.end, text: `${node.text}: ${type}` };
};

export const definition = (file: string, text: string, position: number): Place | null => {
  writeFileSync(`/app/${file}`, text);
  const { source, checker } = open(file, text);
  const node = nodeAt(source, position, ts.isIdentifier);
  let symbol = node && checker.getSymbolAtLocation(node);
  if (symbol && symbol.flags & SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const declared = symbol?.valueDeclaration ?? symbol?.declarations?.[0];
  const where = declared?.getSourceFile();
  if (!declared || !where || !where.fileName.startsWith('/app/') || where.fileName.includes('/node_modules/'))
    return null;
  const name = (declared as { name?: ts.Node }).name ?? declared;
  return { file: where.fileName.slice('/app/'.length), position: name.getStart(where) };
};

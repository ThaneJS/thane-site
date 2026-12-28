/**
 * What the editor asks of TypeScript as someone types: completions, the type of a name, and where it is declared.
 * The program is the project's as last written, with the open file as it stands in the editor.
 */
import * as ts from 'typescript-6';
import { createProgram, projectFiles } from './typescript/standin.js';
import { writeFileSync } from './shims/fs.js';
import type { Completion, Description, Place } from './contract.js';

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
const { SymbolFlags } = ts;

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
const textsOf = (type: ts.Type | undefined): string[] =>
  !type
    ? []
    : type.isUnion()
      ? type.types.flatMap(textsOf)
      : type.isStringLiteral()
        ? [type.value]
        : [];

/** The type that is expected of a text: by what it is given to, or by what it is compared with */
const expectedOf = (checker: ts.TypeChecker, node: ts.StringLiteralLike): ts.Type | undefined => {
  const { parent } = node;
  if (ts.isBinaryExpression(parent) && parent.operatorToken.getText().startsWith('=='))
    return checker.getTypeAtLocation(parent.left === node ? parent.right : parent.left);
  if (ts.isCaseClause(parent)) return checker.getTypeAtLocation(parent.parent.parent.expression);
  return checker.getContextualType(node);
};

export const complete = (file: string, text: string, position: number): Completion[] => {
  const word = /[\w$]*$/.exec(text.slice(0, position))![0];
  const start = position - word.length;
  const rest = /^[\w$]*/.exec(text.slice(position))![0].length;
  const { source, checker } = open(file, text.slice(0, start) + PLACEHOLDER + text.slice(position + rest));

  const literal = nodeAt(source, start, ts.isStringLiteralLike);
  if (literal && literal.getStart(source) < start) {
    const inTag = ts.isTaggedTemplateExpression(literal.parent);
    const texts = inTag ? [] : textsOf(expectedOf(checker, literal));
    return texts.filter((name) => !name.includes(PLACEHOLDER)).map((name) => ({ name, kind: 'text', near: true }));
  }
  const node = nodeAt(source, start, ts.isIdentifier);
  if (node?.text !== PLACEHOLDER) return [];
  const { parent } = node;

  const listed = (symbols: readonly ts.Symbol[], given: Iterable<string> = []): Completion[] => {
    const left = new Set([PLACEHOLDER, ...given]);
    return symbols
      .filter(({ name }) => /^[A-Za-z_$][\w$]*$/.test(name) && !name.startsWith('__@') && !left.has(name))
      .map((symbol) => ({
        name: symbol.name,
        kind: kindOf(symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol),
        near: symbol.declarations?.some((one) => !one.getSourceFile().isDeclarationFile) ?? false,
      }));
  };
  const members = (type: ts.Type, given?: Iterable<string>): Completion[] =>
    listed(checker.getPropertiesOfType(checker.getApparentType(checker.getNonNullableType(type))), given).map(
      (one) => ({ ...one, near: true }),
    );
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
    if (module)
      return listed(checker.getExportsOfModule(module), namesOf(parent.parent.elements)).map((one) => ({
        ...one,
        near: true,
      }));
  }
  if (ts.isBindingElement(parent) && ts.isObjectBindingPattern(parent.parent) && !parent.propertyName)
    return members(checker.getTypeAtLocation(parent.parent), namesOf(parent.parent.elements));
  if (ts.isShorthandPropertyAssignment(parent) || (ts.isPropertyAssignment(parent) && parent.name === node)) {
    const expected = checker.getContextualType(parent.parent);
    const found = expected ? members(expected, namesOf(parent.parent.properties)) : [];
    if (found.length > 0) return found;
  }
  // The name of something new
  else if ((parent as { name?: ts.Node }).name === node) return [];

  const inType = ts.isTypeReferenceNode(parent) || ts.isExpressionWithTypeArguments(parent);
  const meaning = inType ? SymbolFlags.Type | SymbolFlags.Namespace : SymbolFlags.Value | SymbolFlags.Namespace;
  const words = (inType ? TYPE_KEYWORDS : KEYWORDS).map(
    (name): Completion => ({ name, kind: 'keyword', near: false }),
  );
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

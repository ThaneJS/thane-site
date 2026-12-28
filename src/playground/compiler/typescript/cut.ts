/**
 * TypeScript 6 for the playground, cut down to what Thane's compiler asks of it: the parser, the checker and the
 * printer. The editor services, the server, the watcher and the code for older browsers go, which are half of it.
 *
 * TypeScript 7, which Thane builds with, is a native program. Its WebAssembly build is a download of 13 MB. Version 6 is
 * the last one in JavaScript, and checks the same language. It gets no new versions, so this file has none to follow.
 */
import { readFileSync } from 'node:fs';
import { SITE } from '../../../../scripts/lib/paths.js';

const PACKAGE = `${SITE}/node_modules/typescript-6`;

/** The parts of TypeScript's source that go, by their paths */
const GONE =
  /^src\/(?:services|server|jsTyping|deprecatedCompat|typingsInstallerCore|typescript)\/|^src\/compiler\/(?:transformers\/|tsbuild|watch|builder|executeCommandLine|resolutionCache|tracing|symbolWalker|_namespaces)/;
/** Of the transformers those that take types out stay */
const STAYS = /^src\/compiler\/transformers\/(?:ts|utilities|typeSerializer|module\/esnextAnd2015)\.ts$/;

/** What is left still names a few things of the parts that are gone. None is reached with the options of a project here */
const STANDS_IN = `
const unreachable = (name) => () => { throw new Error('The playground has TypeScript without ' + name); };
const asItIs = () => (node) => node;
var tracing = undefined;
const transformClassFields = asItIs, transformLegacyDecorators = asItIs, transformESDecorators = asItIs;
const transformJsx = asItIs, transformESNext = asItIs, transformES2021 = asItIs, transformES2020 = asItIs;
const transformES2019 = asItIs, transformES2018 = asItIs, transformES2017 = asItIs, transformES2016 = asItIs;
const transformES2015 = asItIs, transformGenerators = asItIs, transformDeclarations = asItIs;
const transformModule = asItIs, transformSystemModule = asItIs, transformImpliedNodeFormatDependentModule = asItIs;
const getDeclarationDiagnostics = () => [];
const classHasDeclaredOrExplicitlyAssignedName = () => true;
const createGetSymbolWalker = () => unreachable('symbol walkers');
const flattenDestructuringAssignment = unreachable('destructuring');
const resolveConfigFileProjectName = unreachable('project references');
const getMatchedFileSpec = () => undefined, getMatchedIncludeSpec = () => undefined;
const explainIfFileIsRedirectAndImpliedFormat = () => undefined;
const fileIncludeReasonToDiagnostics = () => undefined;
`;

/** The messages that nothing names any more: those of the command line, of the quick fixes, of the older targets */
const withoutUnusedMessages = (messages: string, rest: string): string => {
  const used = new Set([...rest.matchAll(/\bDiagnostics\.(\w+)/g)].map(([, name]) => name));
  return messages.replace(/^ {2}(\w+): diag\(.*\),?\n/gm, (line, name: string) => (used.has(name) ? line : ''));
};

/** The source of a module that exports `names`, for a bundler to go on with */
export const cutTypeScript = (): string => {
  const text = readFileSync(`${PACKAGE}/lib/typescript.js`, 'utf8').replaceAll('\r\n', '\n');
  const start = text.indexOf('((module) => {\n');
  const end = text.lastIndexOf('})({ get exports()');
  if (start === -1 || end === -1) throw new Error('typescript-6 is not built as it was: look at cut.ts');
  const [head = '', ...sections] = text.slice(start + '((module) => {\n'.length, end).split(/^\/\/ (?=src\/)/m);
  const left = sections
    .map((section) => ({ name: section.slice(0, section.indexOf('\n')).trim(), code: `// ${section}` }))
    .filter(({ name }) => STAYS.test(name) || !GONE.test(name));
  const messages = left.find(({ name }) => name.endsWith('diagnosticInformationMap.generated.ts'));
  const rest = left.filter((section) => section !== messages).map(({ code }) => code);
  if (!messages || rest.length < 30) throw new Error('typescript-6 has other parts than it had: look at cut.ts');
  const code = [withoutUnusedMessages(messages.code, rest.join('\n')), ...rest]
    .join('\n')
    // The system it would find under Node
    .replace(/^var sys = \(\(\) => \{\n[\s\S]*?^\}\)\(\);\n[\s\S]*?(?=^\/\/ src\/)/m, 'var sys = undefined;\n')
    .replace(/\brequire\((?=")/g, 'unreachable(');
  if (!code.includes('var sys = undefined;'))
    throw new Error('typescript-6 finds its system in another way: look at cut.ts');
  // A function and a constant can be exported by its name, and an enum as well
  const names = new Set(
    [...code.matchAll(/^(?:function\*?|var|class|const) ([A-Za-z]\w*)/gm)].map(([, name]) => name!),
  );
  return `/*! TypeScript ${VERSION}, in part. Copyright (c) Microsoft Corporation. Apache License 2.0 */
${head.replace('"use strict";', '').replace(/__export\(typescript_exports[\s\S]*$/, '')}
${STANDS_IN}
${code}
export { ${[...names].join(', ')} };
`;
};

const VERSION: string = (JSON.parse(readFileSync(`${PACKAGE}/package.json`, 'utf8')) as { version: string }).version;

/** The declarations of the language and of the browser, without their comments, which are two thirds of them */
export const libraries = (): Record<string, string> => {
  const files: Record<string, string> = {};
  const add = (name: string): void => {
    const file = `lib.${name}.d.ts`;
    if (files[file] !== undefined) return;
    const text = readFileSync(`${PACKAGE}/lib/${file}`, 'utf8').replaceAll('\r\n', '\n');
    files[file] = '';
    for (const [, reference] of text.matchAll(/^\/\/\/ <reference lib="([^"]+)" \/>/gm)) add(reference!);
    files[file] = text
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/(?!\/ <reference).*\n/gm, '')
      .replace(/^[ \t]+/gm, '')
      .replace(/\n{2,}/g, '\n');
  };
  for (const name of ['esnext', 'dom', 'dom.iterable', 'dom.asynciterable']) add(name);
  return files;
};

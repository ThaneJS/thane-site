/**
 * Highlighted code as static HTML: one `<span class="line">` a line, and short classes for the tokens, so that a
 * page's markup stays small and both themes colour it from `src/styles/code.css`.
 *
 * Shiki reads the grammars. Its theme here has no colours: each scope is given a number, and a number is a class.
 */
import { createHighlighter, type Highlighter, type ThemeRegistration } from 'shiki';
import { escapeHtml } from './paths.js';

/** The classes, each with the scopes it is for. A later scope that is more specific wins, as in any theme. */
const CLASSES: [name: string, scopes: string[]][] = [
  ['c', ['comment', 'punctuation.definition.comment']],
  ['s', ['string', 'string.quoted', 'string.template', 'punctuation.definition.string', 'constant.other.symbol']],
  ['n', ['constant.numeric', 'constant.language', 'support.constant', 'keyword.other.unit', 'constant.character']],
  ['k', ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'variable.language']],
  ['f', ['entity.name.function', 'support.function', 'meta.function-call entity.name.function', 'variable.function']],
  ['t', ['entity.name.type', 'support.type', 'support.class', 'entity.name.class', 'entity.other.inherited-class']],
  ['g', ['entity.name.tag', 'punctuation.definition.tag', 'support.class.component']],
  [
    'a',
    ['entity.other.attribute-name', 'support.type.property-name', 'meta.object-literal.key', 'variable.other.property'],
  ],
  [
    'p',
    [
      'punctuation',
      'meta.brace',
      'keyword.operator',
      'punctuation.definition.template-expression',
      'storage.type.function.arrow',
    ],
  ],
  ['d', ['markup.deleted', 'invalid']],
  ['i', ['markup.inserted']],
];

const colourOf = (index: number): string => `#0000${(index + 1).toString(16).padStart(2, '0')}`;
const theme: ThemeRegistration = {
  name: 'thane-classes',
  type: 'dark',
  colors: { 'editor.foreground': '#0000ff', 'editor.background': '#000000' },
  settings: [
    { settings: { foreground: '#0000ff', background: '#000000' } },
    ...CLASSES.map(([, scope], index) => ({ scope, settings: { foreground: colourOf(index) } })),
    // Text between tags, and a plain name, is plain
    {
      scope: ['meta.template.expression', 'variable', 'variable.other.readwrite', 'text.html'],
      settings: { foreground: '#0000ff' },
    },
  ],
};
const classOf = new Map(CLASSES.map(([name], index) => [colourOf(index).toUpperCase(), name]));

/** The names a code block is written with, to a grammar and to what a reader is told */
const LANGUAGES: Record<string, { grammar: string; label: string }> = {
  ts: { grammar: 'ts-tags', label: 'TypeScript' },
  typescript: { grammar: 'ts-tags', label: 'TypeScript' },
  js: { grammar: 'ts-tags', label: 'JavaScript' },
  tsx: { grammar: 'tsx', label: 'TSX' },
  tsrx: { grammar: 'tsx', label: 'TSRX' },
  jsx: { grammar: 'tsx', label: 'JSX' },
  html: { grammar: 'html', label: 'HTML' },
  css: { grammar: 'css', label: 'CSS' },
  json: { grammar: 'json', label: 'JSON' },
  jsonc: { grammar: 'jsonc', label: 'JSON' },
  sh: { grammar: 'bash', label: 'Shell' },
  bash: { grammar: 'bash', label: 'Shell' },
  shell: { grammar: 'bash', label: 'Shell' },
  powershell: { grammar: 'powershell', label: 'PowerShell' },
  vue: { grammar: 'vue', label: 'Vue' },
  svelte: { grammar: 'svelte', label: 'Svelte' },
  diff: { grammar: 'diff', label: 'Diff' },
  nginx: { grammar: 'text', label: 'nginx' },
  yaml: { grammar: 'yaml', label: 'YAML' },
  yml: { grammar: 'yaml', label: 'YAML' },
  text: { grammar: 'text', label: 'Text' },
  output: { grammar: 'text', label: 'Output' },
  http: { grammar: 'http', label: 'HTTP' },
};

export const languageOfFile = (file: string): string => {
  const extension = file.slice(file.lastIndexOf('.') + 1);
  return LANGUAGES[extension] ? extension : 'text';
};
export const languageLabel = (language: string): string => LANGUAGES[language]?.label ?? 'Text';

let loading: Promise<Highlighter> | undefined;
const highlighter = (): Promise<Highlighter> =>
  (loading ??= createHighlighter({
    themes: [theme],
    langs: [...new Set(Object.values(LANGUAGES).map(({ grammar }) => grammar))].filter((grammar) => grammar !== 'text'),
  }));

export interface HighlightOptions {
  /** Lines to mark, from 1: `3-5,9` */
  marked?: string | undefined;
  /** Lines that were added or taken out, from 1 */
  added?: ReadonlySet<number>;
  removed?: ReadonlySet<number>;
}

export const lineSet = (ranges: string | undefined): Set<number> => {
  const lines = new Set<number>();
  for (const range of (ranges ?? '').split(',')) {
    const [from, to = from] = range.trim().split('-').map(Number);
    if (!from) continue;
    for (let line = from; line <= to!; line++) lines.add(line);
  }
  return lines;
};

const known = new Map<string, string>();

/** The inside of a `<code>`: a span a line, whose text is the code's own */
export const highlight = async (code: string, language: string, options: HighlightOptions = {}): Promise<string> => {
  const text = code.replace(/\n+$/, '');
  const { marked, added, removed } = options;
  const key = `${language}\n${marked ?? ''}\n${[...(added ?? [])]}\n${[...(removed ?? [])]}\n${text}`;
  const made = known.get(key);
  if (made !== undefined) return made;
  const grammar = LANGUAGES[language]?.grammar ?? 'text';
  const marks = lineSet(marked);
  const lines: { content: string; name: string | undefined }[][] = [];
  if (grammar === 'text') {
    for (const line of text.split('\n')) lines.push([{ content: line, name: undefined }]);
  } else {
    const { tokens } = (await highlighter()).codeToTokens(text, { lang: grammar as never, theme: 'thane-classes' });
    for (const line of tokens) {
      const merged: { content: string; name: string | undefined }[] = [];
      for (const token of line) {
        const scoped = classOf.get((token.color ?? '').toUpperCase());
        // The grammar of tagged templates calls the tag itself a comment
        const name = scoped === 'c' && /^\s*(html|css)$/.test(token.content) ? 'f' : scoped;
        const last = merged.at(-1);
        // White space takes the class of what is before it, which saves a span
        if (last && (last.name === name || /^\s+$/.test(token.content))) last.content += token.content;
        else merged.push({ content: token.content, name });
      }
      lines.push(merged);
    }
  }
  const html = lines
    .map((line, index) => {
      const at = index + 1;
      const kind = `${marks.has(at) ? ' mark' : ''}${added?.has(at) ? ' add' : ''}${removed?.has(at) ? ' del' : ''}`;
      const inside = line
        .map(({ content, name }) =>
          name ? `<span class="${name}">${escapeHtml(content)}</span>` : escapeHtml(content),
        )
        .join('');
      return `<span class="line${kind}">${inside}</span>`;
    })
    .join('\n');
  known.set(key, html);
  return html;
};

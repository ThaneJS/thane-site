/**
 * Highlighted code as static HTML: one `<span class="line">` a line, and short classes for the pieces, so that a
 * page's markup stays small and both themes colour it from `src/styles/4-code.css`. The editor uses the same reader.
 */
import { pieces, type Kind } from '../../src/app/editor/services/Highlight.js';
import { escapeHtml } from './paths.js';

/** The names a code block is written with: how it is read, and what a reader is told */
const LANGUAGES: Record<string, { grammar: string; label: string }> = {
  ts: { grammar: 'ts', label: 'TypeScript' },
  typescript: { grammar: 'ts', label: 'TypeScript' },
  js: { grammar: 'ts', label: 'JavaScript' },
  tsx: { grammar: 'tsx', label: 'TSX' },
  tsrx: { grammar: 'tsx', label: 'TSRX' },
  jsx: { grammar: 'tsx', label: 'JSX' },
  html: { grammar: 'html', label: 'HTML' },
  css: { grammar: 'css', label: 'CSS' },
  json: { grammar: 'json', label: 'JSON' },
  jsonc: { grammar: 'json', label: 'JSON' },
  sh: { grammar: 'sh', label: 'Shell' },
  bash: { grammar: 'sh', label: 'Shell' },
  shell: { grammar: 'sh', label: 'Shell' },
  powershell: { grammar: 'sh', label: 'PowerShell' },
  vue: { grammar: 'html', label: 'Vue' },
  svelte: { grammar: 'html', label: 'Svelte' },
  diff: { grammar: 'diff', label: 'Diff' },
  nginx: { grammar: 'text', label: 'nginx' },
  yaml: { grammar: 'yaml', label: 'YAML' },
  yml: { grammar: 'yaml', label: 'YAML' },
  text: { grammar: 'text', label: 'Text' },
  output: { grammar: 'text', label: 'Output' },
  http: { grammar: 'text', label: 'HTTP' },
};

export const languageOfFile = (file: string): string => {
  const extension = file.slice(file.lastIndexOf('.') + 1);
  return LANGUAGES[extension] ? extension : 'text';
};
export const languageLabel = (language: string): string => LANGUAGES[language]?.label ?? 'Text';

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

/** The pieces of a line each: a comment or a template string goes over more than one */
const linesOf = (text: string, grammar: string): [text: string, kind: Kind | 'd' | 'i'][][] => {
  if (grammar === 'diff')
    return text.split('\n').map((line) => [[line, line.startsWith('+') ? 'i' : line.startsWith('-') ? 'd' : '']]);
  const lines: [string, Kind][][] = [[]];
  for (const [piece, kind] of pieces(text, grammar)) {
    piece.split('\n').forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines.at(-1)!.push([part, part.trim() ? kind : '']);
    });
  }
  return lines;
};

/** The inside of a `<code>`: a span a line, whose text is the code's own */
export const highlight = (code: string, language: string, options: HighlightOptions = {}): string => {
  const { marked, added, removed } = options;
  const marks = lineSet(marked);
  return linesOf(code.replace(/\n+$/, ''), LANGUAGES[language]?.grammar ?? 'text')
    .map((line, index) => {
      const at = index + 1;
      const kind = `${marks.has(at) ? ' mark' : ''}${added?.has(at) ? ' add' : ''}${removed?.has(at) ? ' del' : ''}`;
      const inside = line
        .map(([text, name]) => (name ? `<span class="${name}">${escapeHtml(text)}</span>` : escapeHtml(text)))
        .join('');
      return `<span class="line${kind}">${inside}</span>`;
    })
    .join('\n');
};

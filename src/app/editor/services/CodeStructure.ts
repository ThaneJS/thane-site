/** What belongs together in a code: brackets, tags, and the parts that can be folded away */
import type { Piece } from './Highlight.js';
import { lineAt, type Span } from '../models/CodeState.js';

/** Two brackets, or the two tags of an element */
export interface Pair {
  open: Span;
  close: Span;
}
export interface Structure {
  brackets: Pair[];
  tags: Pair[];
  /** What a fold hides, by the start of the line that it is on */
  folds: Map<number, Span>;
  /** Brackets and tags that nothing closes, the innermost last */
  open: Span[];
}

const CLOSES: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const VOID = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;

/** Reads the pieces of a code: a bracket in a text or a comment is none */
export const structureOf = (text: string, pieces: readonly Piece[]): Structure => {
  const brackets: Pair[] = [];
  const tags: Pair[] = [];
  const comments: Span[] = [];
  const open: { sign: string; at: Span }[] = [];
  const elements: { name: string; at: Span }[] = [];
  /** The tag that is being read, to its `>` */
  let tag: { name: string; from: number; closes: boolean } | undefined;
  let start = 0;
  for (const [piece, kind] of pieces) {
    if (kind === 'p') {
      for (const { 0: sign, index } of piece.matchAll(/[()[\]{}]/g)) {
        const at = { from: start + index, to: start + index + 1 };
        const opener = CLOSES[sign];
        if (!opener) open.push({ sign, at });
        else if (open.at(-1)?.sign === opener) brackets.push({ open: open.pop()!.at, close: at });
      }
    } else if (kind === 'g') {
      for (const { 0: sign, index } of piece.matchAll(/<\/?[\w.:-]*|\/?>/g)) {
        const from = start + index;
        if (sign.startsWith('<')) {
          tag = { name: sign.replace(/^<\/?/, ''), from, closes: sign.startsWith('</') };
          continue;
        }
        if (!tag || sign === '/>' || VOID.test(tag.name)) {
          tag = undefined;
          continue;
        }
        const at = { from: tag.from, to: from + 1 };
        const same = tag.closes ? elements.findLastIndex(({ name }) => name === tag!.name) : -1;
        if (!tag.closes) elements.push({ name: tag.name, at });
        else if (same !== -1) tags.push({ open: elements.splice(same)[0]!.at, close: at });
        tag = undefined;
      }
    } else if (kind === 'c' && piece.startsWith('/*'))
      comments.push({ from: start + 2, to: start + piece.trimEnd().length - 2 });
    start += piece.length;
  }

  const folds = new Map<number, Span>();
  const parts = [
    ...brackets.filter(({ open: { from } }) => text[from] !== '('),
    ...tags,
    // Between its two marks
    ...comments.map(({ from, to }) => ({ open: { from, to: from }, close: { from: to, to } })),
  ];
  for (const { open: first, close } of parts) {
    const line = lineAt(text, first.to);
    const known = folds.get(line.from);
    // The largest part that starts on a line is the one to fold there
    if (close.from > line.to && (!known || close.from > known.to))
      folds.set(line.from, { from: first.to, to: close.from });
  }
  const left = [...open, ...elements].map(({ at }) => at).sort((a, b) => a.from - b.from);
  return { brackets, tags, folds, open: left };
};

/** The bracket at a cursor, before it or after it, with the other one of its pair */
export const pairAt = ({ brackets }: Structure, position: number): Pair | undefined =>
  brackets.find(({ open, close }) => open.to === position || close.to === position) ??
  brackets.find(({ open, close }) => open.from === position || close.from === position);

/** The parts to fold at some lines: what starts there, else the smallest that holds them. Without lines, all */
export const foldsAt = ({ folds }: Structure, lines?: readonly Span[]): Span[] =>
  lines
    ? lines.flatMap((line) => {
        const own = folds.get(line.from);
        const around = [...folds.values()].filter(({ from, to }) => from < line.from && to >= line.from);
        const found = own ?? around.sort((a, b) => b.from - a.from)[0];
        return found ? [found] : [];
      })
    : [...folds.values()];

/** The smallest part around a selection: first what is in it, then all of it */
export const partAround = ({ brackets, tags }: Structure, { from, to }: Span): Span | undefined =>
  [...brackets, ...tags]
    .flatMap(({ open, close }) => [
      { from: open.to, to: close.from },
      { from: open.from, to: close.to },
    ])
    .filter((part) => part.from <= from && part.to >= to && part.to - part.from > to - from)
    .sort((a, b) => a.to - a.from - (b.to - b.from))[0];

// ---- Folded code: what the editor shows has one character in the place of each part that is folded

export const PLACEHOLDER = '…';

export const shownText = (text: string, folds: readonly Span[]): string => {
  let result = '';
  let last = 0;
  for (const { from, to } of folds) {
    result += text.slice(last, from) + PLACEHOLDER;
    last = to;
  }
  return result + text.slice(last);
};
/** Where a place of the code is in what shows */
export const toShown = (folds: readonly Span[], position: number): number => {
  let hidden = 0;
  for (const { from, to } of folds) {
    if (position <= from) break;
    if (position < to) return from - hidden;
    hidden += to - from - PLACEHOLDER.length;
  }
  return position - hidden;
};
/** Where a place that shows is in the code */
export const fromShown = (folds: readonly Span[], shown: number): number => {
  let position = shown;
  for (const { from, to } of folds) {
    if (position <= from) break;
    position += to - from - PLACEHOLDER.length;
  }
  return position;
};

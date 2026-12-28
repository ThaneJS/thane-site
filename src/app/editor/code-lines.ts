/** The lines the editor shows: the pieces of the code, with what is marked in them, without what is folded */
import { PLACEHOLDER } from './code-structure.js';
import type { Span } from './code-state.js';
import type { Piece } from './highlight.js';

/** A piece of a line, with the classes it has */
export type Part = [text: string, look: string];
/** A part of the code with a look of its own: a problem, a place that was searched */
export interface Mark extends Span {
  look: string;
}
export interface CodeLine {
  /** Stays with a line while others come and go around it, so that the page keeps its elements */
  id: number;
  parts: Part[];
  length: number;
}
export interface Row {
  id: number;
  parts: Part[];
  /** How many lines of the code it is after the row before it: more than one after a fold */
  step: number;
  fold: '' | 'open' | 'closed';
  problem: '' | 'error' | 'warning';
  /** A cursor is on it */
  active: boolean;
}

/** Characters that take no place, or another than they seem to: whoever pastes one should see it */
const HIDDEN =
  /[\0-\x08\x0b-\x1f\x7f-\x9f\xad\u061c\u200b\u200e\u200f\u2028\u2029\u202d\u202e\u2066\u2067\u2069\ufeff]/;

const isSame = (a: readonly Part[], b: readonly Part[]): boolean =>
  a === b || (a.length === b.length && a.every(([text, look], at) => text === b[at]![0] && look === b[at]![1]));

let ids = 0;
/** The pieces by lines. A line that `before` has as well is the same object */
export const linesOf = (pieces: readonly Piece[], before: readonly CodeLine[]): CodeLine[] => {
  const all: Part[][] = [[]];
  for (const [piece, kind] of pieces) {
    piece.split('\n').forEach((text, index) => {
      if (index > 0) all.push([]);
      if (!text) return;
      if (!HIDDEN.test(text)) all.at(-1)!.push([text, kind]);
      else
        for (const one of text.split(new RegExp(`(${HIDDEN.source})`)))
          if (one) all.at(-1)!.push([one, HIDDEN.test(one) ? 'hidden-character' : kind]);
    });
  }
  let start = 0;
  let end = 0;
  const most = Math.min(all.length, before.length);
  while (start < most && isSame(all[start]!, before[start]!.parts)) start++;
  while (end < most - start && isSame(all[all.length - 1 - end]!, before[before.length - 1 - end]!.parts)) end++;
  return all.map((parts, index) => {
    if (index < start) return before[index]!;
    if (index >= all.length - end) return before[index - all.length + before.length]!;
    // A line that changed keeps its element
    const known = index < before.length - end ? before[index]!.id : ids++;
    return { id: known, parts, length: parts.reduce((sum, [text]) => sum + text.length, 0) };
  });
};

/** The parts of a line from one column to another */
const cut = (parts: readonly Part[], from: number, to: number): Part[] => {
  const result: Part[] = [];
  let at = 0;
  for (const [text, look] of parts) {
    const inside = text.slice(Math.max(0, from - at), Math.max(0, to - at));
    if (inside) result.push([inside, look]);
    at += text.length;
  }
  return result;
};
/** The parts of a line that starts at `start`, split where a mark begins or ends */
const marked = (parts: Part[], start: number, marks: readonly Mark[]): Part[] => {
  let result = parts;
  for (const { from, to, look } of marks) {
    const [a, b] = [Math.max(0, from - start), to - start];
    if (b <= a) continue;
    result = [
      ...cut(result, 0, a),
      ...cut(result, a, b).map(([text, known]): Part => [text, known ? `${known} ${look}` : look]),
      ...cut(result, b, Infinity),
    ];
  }
  return result;
};

interface Shown {
  lines: readonly CodeLine[];
  /** In the order of the text */
  marks: readonly Mark[];
  folds: readonly Span[];
  /** What could be folded, by the start of its line */
  foldable: ReadonlyMap<number, Span>;
  cursors: readonly number[];
}
/** The rows of what shows. One that `before` has as well is the same object: the page then has nothing to do for it */
export const rowsOf = ({ lines, marks, folds, foldable, cursors }: Shown, before: readonly Row[]): Row[] => {
  const known = new Map(before.map((row) => [row.id, row]));
  const rows: Row[] = [];
  let start = 0;
  let last = -1;
  let fold = 0;
  let mark = 0;
  const marksIn = (from: number, to: number): Mark[] => {
    const found: Mark[] = [];
    for (let index = mark; index < marks.length && marks[index]!.from <= to; index++)
      if (marks[index]!.to >= from) found.push(marks[index]!);
    return found;
  };
  for (let index = 0; index < lines.length; index++) {
    const { id, length } = lines[index]!;
    const first = index;
    while (mark < marks.length && marks[mark]!.to < start) mark++;
    let from = start;
    let end = start + length;
    let parts = marked(lines[index]!.parts, start, marksIn(start, end));
    // A fold takes the lines to the one where it ends, whose rest comes after it
    let shift = 0;
    while (folds[fold] && folds[fold]!.from <= end) {
      const part = folds[fold++]!;
      const head = cut(parts, 0, part.from - from + shift);
      while (end < part.to) {
        from = end + 1;
        end = from + lines[++index]!.length;
      }
      const rest = cut(marked(lines[index]!.parts, from, marksIn(from, end)), part.to - from, Infinity);
      parts = [...head, [PLACEHOLDER, 'fold'], ...rest];
      shift = head.reduce((sum, [text]) => sum + text.length, 0) + PLACEHOLDER.length - (part.to - from);
    }
    const looks = marksIn(start, end).map(({ look }) => look);
    const row: Row = {
      id,
      parts,
      step: first - last,
      fold: index > first ? 'closed' : foldable.has(start) ? 'open' : '',
      problem: looks.includes('error') ? 'error' : looks.includes('warning') ? 'warning' : '',
      active: cursors.some((at) => start <= at && at <= end),
    };
    const old = known.get(id);
    const isOld =
      old &&
      old.step === row.step &&
      old.fold === row.fold &&
      old.problem === row.problem &&
      old.active === row.active &&
      isSame(old.parts, row.parts);
    rows.push(isOld ? old : row);
    last = first;
    start = end + 1;
  }
  return rows;
};

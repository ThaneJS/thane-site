/** Finds and replaces a text, or a pattern, in a code */
import { spanOf, type Change, type Range, type Span } from '../models/CodeState.js';

export interface Query {
  text: string;
  replace: string;
  matchCase: boolean;
  wholeWord: boolean;
  /** `text` is a regular expression */
  isPattern: boolean;
}
export const NO_QUERY: Query = { text: '', replace: '', matchCase: false, wholeWord: false, isPattern: false };
const MOST = 5000;

/** The query as a pattern, and undefined while it is none */
const patternOf = ({ text, matchCase, wholeWord, isPattern }: Query): RegExp | undefined => {
  if (!text) return undefined;
  const source = isPattern ? text : text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
  try {
    return new RegExp(wholeWord ? `(?<![\\w$])(?:${source})(?![\\w$])` : source, `gmu${matchCase ? '' : 'i'}`);
  } catch {
    return undefined;
  }
};

export const isBroken = (query: Query): boolean => query.text !== '' && !patternOf(query);
export const foundIn = (code: string, query: Query): Span[] => {
  const pattern = patternOf(query);
  const found: Span[] = [];
  if (!pattern) return found;
  for (const { 0: text, index } of code.matchAll(pattern)) {
    if (text) found.push({ from: index, to: index + text.length });
    if (found.length === MOST) break;
  }
  return found;
};

/** What comes after a selection, or before it, and from the other end when there is no more */
export const nextOf = (found: readonly Span[], range: Range, by: -1 | 1): Span | undefined => {
  const { from, to } = spanOf(range);
  return by === 1
    ? (found.find((one) => one.from >= to && !(one.from === from && one.to === to)) ?? found[0])
    : (found.findLast((one) => one.to <= from) ?? found.at(-1));
};

/** The change that replaces a place. In a pattern `$1` is what its first group found */
export const replaced = (code: string, { from, to }: Span, query: Query): Change => {
  const pattern = query.isPattern ? patternOf(query) : undefined;
  if (!pattern) return { from, to, insert: query.replace };
  pattern.lastIndex = from;
  const match = pattern.exec(code);
  const insert = query.replace.replace(/\$(\$|&|\d)|\\n/g, (written, sign?: string) =>
    !sign ? '\n' : sign === '$' ? '$' : sign === '&' ? (match?.[0] ?? '') : (match?.[Number(sign)] ?? written),
  );
  return { from, to, insert };
};

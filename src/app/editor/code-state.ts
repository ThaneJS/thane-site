/**
 * A text with its selections, and what can be done to it. Each edit is a function from one state to the next, or to
 * `null` where it has nothing to do. Nothing here knows of a page, so it is all tested without one.
 */

/** From where a selection was begun to where its cursor is: they are the same without one */
export interface Range {
  anchor: number;
  head: number;
}
export interface Span {
  from: number;
  to: number;
}
export interface Change extends Span {
  insert: string;
}
export interface CodeState {
  text: string;
  /** The last one is the main one: it is the browser's own */
  ranges: readonly Range[];
  /** Where closing brackets stand that the editor put in: typing one there goes over it */
  closers: readonly number[];
  /** What is folded away, in the order of the text and none in another */
  folds: readonly Span[];
}

export const INDENT = '  ';
export const cursor = (at: number): Range => ({ anchor: at, head: at });
export const spanOf = ({ anchor, head }: Range): Span => ({
  from: Math.min(anchor, head),
  to: Math.max(anchor, head),
});
export const mainOf = ({ ranges }: CodeState): Range => ranges.at(-1)!;
export const stateOf = (text: string, ...ranges: Range[]): CodeState => ({
  text,
  ranges: ranges.length > 0 ? ranges : [cursor(0)],
  closers: [],
  folds: [],
});

export const lineAt = (text: string, position: number): Span => {
  const to = text.indexOf('\n', position);
  return { from: position === 0 ? 0 : text.lastIndexOf('\n', position - 1) + 1, to: to === -1 ? text.length : to };
};
const indentationOf = (text: string, position: number): string => {
  const { from, to } = lineAt(text, position);
  return /^[ \t]*/.exec(text.slice(from, to))![0];
};

/** Where a position is after some changes, which are in the order of the text. What is put in at it comes before it */
export const moved = (position: number, changes: readonly Change[]): number => {
  let by = 0;
  for (const { from, to, insert } of changes) {
    if (from > position) break;
    if (to > position) return from + by + insert.length;
    by += insert.length - (to - from);
  }
  return position + by;
};

/** The one change that makes `next` of `text`, with the cursor at `head` after it */
export const changeBetween = (text: string, next: string, head = next.length): Change => {
  // Whole parts first: a long text is compared at each letter
  const PART = 1024;
  const most = Math.min(text.length, next.length - head);
  let end = 0;
  const isSameEnd = (size: number) =>
    text.slice(text.length - end - size, text.length - end) === next.slice(next.length - end - size, next.length - end);
  while (end + PART <= most && isSameEnd(PART)) end += PART;
  while (end < most && isSameEnd(1)) end++;
  const room = Math.min(text.length, next.length) - end;
  let from = 0;
  while (from + PART <= room && text.slice(from, from + PART) === next.slice(from, from + PART)) from += PART;
  while (from < room && text[from] === next[from]) from++;
  return { from, to: text.length - end, insert: next.slice(from, next.length - end) };
};

/** Ranges that touch become one, and the main one stays last */
const joined = (ranges: readonly Range[]): Range[] => {
  const main = ranges.at(-1)!;
  const sorted = [...ranges].sort((a, b) => spanOf(a).from - spanOf(b).from || spanOf(a).to - spanOf(b).to);
  const result: { range: Range; main: boolean }[] = [];
  for (const range of sorted) {
    const last = result.at(-1);
    const [a, b] = [last && spanOf(last.range), spanOf(range)];
    if (!last || !a || b.from > a.to || (b.from === a.to && a.from !== a.to && b.from !== b.to)) {
      result.push({ range, main: range === main });
      continue;
    }
    const [from, to] = [a.from, Math.max(a.to, b.to)];
    const backward = range.head < range.anchor || last.range.head < last.range.anchor;
    last.range = backward ? { anchor: to, head: from } : { anchor: from, head: to };
    last.main ||= range === main;
  }
  return [...result.filter((one) => !one.main), ...result.filter((one) => one.main)].map(({ range }) => range);
};
/** A fold opens when a selection begins or ends in it */
export const withRanges = (state: CodeState, ranges: readonly Range[]): CodeState => ({
  ...state,
  ranges: joined(ranges),
  folds: state.folds.filter(
    ({ from, to }) => !ranges.some(({ anchor, head }) => [anchor, head].some((end) => from < end && end < to)),
  ),
});

/** Makes changes, which are in the order of the text. Without `ranges`, the selections stay with what they hold */
export const changed = (state: CodeState, changes: readonly Change[], ranges?: readonly Range[]): CodeState => {
  let text = '';
  let last = 0;
  for (const { from, to, insert } of changes) {
    text += state.text.slice(last, from) + insert;
    last = to;
  }
  return withRanges(
    {
      ...state,
      text: text + state.text.slice(last),
      closers: state.closers
        .filter((at) => !changes.some(({ from, to }) => from <= at && at < to))
        .map((at) => moved(at, changes)),
      folds: state.folds
        .filter((fold) => !changes.some(({ from, to }) => from < fold.to && to > fold.from))
        // What is put in at either end is not in it
        .map(({ from, to }) => ({
          from: moved(from, changes),
          to: moved(
            to,
            changes.filter((change) => change.from < to),
          ),
        })),
    },
    ranges ?? state.ranges.map(({ anchor, head }) => ({ anchor: moved(anchor, changes), head: moved(head, changes) })),
  );
};

/** What goes in at one selection. `anchor` and `head` count from the start of what is put in */
interface Put extends Change {
  anchor: number;
  head: number;
}
const at = ({ from, to }: Span, insert: string, head = insert.length, anchor = head): Put => ({
  from,
  to,
  insert,
  anchor,
  head,
});
/** The same edit at each selection */
const each = (state: CodeState, make: (span: Span) => Put): CodeState => {
  const puts = state.ranges.map((range, index) => ({ index, put: make(spanOf(range)) }));
  const ordered = [...puts].sort((a, b) => a.put.from - b.put.from);
  const ranges: Range[] = [];
  let by = 0;
  for (const { index, put } of ordered) {
    ranges[index] = { anchor: put.from + by + put.anchor, head: put.from + by + put.head };
    by += put.insert.length - (put.to - put.from);
  }
  return changed(
    state,
    ordered.map(({ put: { from, to, insert } }) => ({ from, to, insert })),
    ranges,
  );
};

// ---- Typing

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', "'": "'", '"': '"', '`': '`' };
const isQuote = (char: string): boolean => PAIRS[char] === char;

export const insert = (state: CodeState, text: string): CodeState => {
  const lines = text.split('\n');
  // As many lines as there are cursors: one for each, as they were copied
  if (state.ranges.length > 1 && lines.length === state.ranges.length) {
    const order = state.ranges.map((range, index) => ({ index, from: spanOf(range).from }));
    order.sort((a, b) => a.from - b.from);
    const own = new Map(order.map(({ from }, index) => [from, lines[index]!]));
    return each(state, (span) => at(span, own.get(span.from)!));
  }
  return each(state, (span) => at(span, text));
};

/** A character as it is typed, where it is more than itself: a bracket brings the other, and goes over one that is there */
export const typed = (state: CodeState, char: string): CodeState | null => {
  const { text, closers } = state;
  const spans = state.ranges.map(spanOf);
  if (spans.every(({ from, to }) => from === to && text[from] === char && closers.includes(from))) {
    const after = withRanges(
      state,
      spans.map(({ from }) => cursor(from + 1)),
    );
    return { ...after, closers: closers.filter((one) => !spans.some(({ from }) => from === one)) };
  }
  const close = PAIRS[char];
  if (!close) return null;
  if (spans.every(({ from, to }) => from < to))
    return each(state, (span) => {
      const held = text.slice(span.from, span.to);
      return at(span, char + held + close, 1 + held.length, 1);
    });
  const opens = ({ from, to }: Span): boolean =>
    from === to &&
    /^(?:[\s)\]}>;:,]|$)/.test(text.slice(from, from + 1)) &&
    // A quote after a letter is an apostrophe, and one after itself ends what it began
    !(isQuote(char) && /[\w$'"`]/.test(text[from - 1] ?? '') && !(char === '`' && /[\w$]/.test(text[from - 1] ?? '')));
  if (!spans.every(opens)) return null;
  const next = each(state, (span) => at(span, char + close, 1));
  return { ...next, closers: [...next.closers, ...next.ranges.map(({ head }) => head)] };
};

/** The tag that ends a text and holds what comes after it: `<ul class="teas">`, and no `<br>` or `Map<string>` */
const VOID = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
const openTag = (before: string): string | undefined => {
  const text = before.replace(/\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '');
  const [, name, end] = /(?:^|[^\w$.])<([a-z][\w-]*)(?:[^<>"']|"[^"]*"|'[^']*')*?(\/?)>$/i.exec(text) ?? [];
  return name && !end && !VOID.test(name) ? name : undefined;
};

/** A new line, as far in as what it follows. Between two brackets, the second goes to a line of its own */
export const newLine = (state: CodeState): CodeState =>
  each(state, ({ from, to }) => {
    const { text } = state;
    const line = lineAt(text, from);
    const before = text.slice(line.from, from);
    const after = text.slice(to, lineAt(text, to).to);
    const base = /^[ \t]*/.exec(before)![0];
    const said = before.trimEnd();
    // White space at the end of a line is of no use
    const start = said === '' ? line.from : line.from + said.length;
    const end = to + /^[ \t]*/.exec(after)![0].length;
    const holds =
      /[([{]$/.test(said) || /(?:^|[^\w$])(?:html|css)`$/.test(said) || said.trim() === '>' || !!openTag(said);
    if (holds && /^[)\]}`]|^<\//.test(after.trimStart()))
      return at({ from: start, to: end }, `\n${base}${INDENT}\n${base}`, 1 + base.length + INDENT.length);
    const goesOn = holds || /(?:=>|[^=!<>]=|&&|\|\||\?)$/.test(said);
    return at({ from: start, to: end }, `\n${base}${goesOn ? INDENT : ''}`);
  });

/** An empty line under each cursor */
export const lineBelow = (state: CodeState): CodeState =>
  each(state, ({ to }) => {
    const end = lineAt(state.text, to).to;
    return at({ from: end, to: end }, `\n${indentationOf(state.text, to)}`);
  });

/** `>` in an HTML file brings the tag that closes the one it ends */
export const closedTag = (state: CodeState): CodeState | null => {
  const { from, to } = spanOf(mainOf(state));
  const name =
    from === to && state.ranges.length === 1 && openTag(`${state.text.slice(lineAt(state.text, from).from, from)}>`);
  return name ? each(state, (span) => at(span, `></${name}>`, 1)) : null;
};

/** Backspace, where it takes more than one character: a pair of brackets with nothing in it, and a step of indentation */
export const deletedBack = (state: CodeState, always = false): CodeState | null => {
  const { text } = state;
  let special = always;
  const spans = state.ranges.map((range): Span => {
    const { from, to } = spanOf(range);
    if (from < to || from === 0) return { from, to };
    const fold = state.folds.find((one) => one.to === from);
    if (fold) {
      special = true;
      return fold;
    }
    if (PAIRS[text[from - 1]!] === text[from] && text[from]) {
      special = true;
      return { from: from - 1, to: from + 1 };
    }
    const before = text.slice(lineAt(text, from).from, from);
    if (/^ {2,}$/.test(before)) {
      special = true;
      return { from: from - (before.length % INDENT.length || INDENT.length), to };
    }
    return { from: from - (/[\uDC00-\uDFFF]/.test(text[from - 1]!) ? 2 : 1), to };
  });
  if (!special) return null;
  let index = 0;
  return each(state, () => at(spans[index++]!, ''));
};
export const deletedForward = (state: CodeState): CodeState =>
  each(state, ({ from, to }) =>
    at(
      { from, to: from < to || to === state.text.length ? to : to + (/[\uD800-\uDBFF]/.test(state.text[to]!) ? 2 : 1) },
      '',
    ),
  );

// ---- Whole lines

/** The lines that hold a selection, each once: a selection that ends at the start of a line does not hold it */
const blocksOf = ({ text, ranges }: CodeState): Span[] => {
  const blocks: Span[] = [];
  for (const { from, to } of ranges.map(spanOf).sort((a, b) => a.from - b.from)) {
    const start = lineAt(text, from).from;
    const end = lineAt(text, to > from && lineAt(text, to).from === to ? to - 1 : to).to;
    const last = blocks.at(-1);
    if (last && start <= last.to + 1) last.to = Math.max(last.to, end);
    else blocks.push({ from: start, to: end });
  }
  return blocks;
};
/** Each line of the blocks, with where it starts */
const linesIn = (state: CodeState): { from: number; line: string }[] =>
  blocksOf(state).flatMap(({ from, to }) => {
    let start = from;
    return state.text
      .slice(from, to)
      .split('\n')
      .map((line) => {
        const found = { from: start, line };
        start += line.length + 1;
        return found;
      });
  });

export const indented = (state: CodeState): CodeState =>
  changed(
    state,
    linesIn(state)
      .filter(({ line }, _index, all) => line !== '' || all.length === 1)
      .map(({ from }) => ({ from, to: from, insert: INDENT })),
  );
export const outdented = (state: CodeState): CodeState | null => {
  const changes = linesIn(state)
    .map(({ from, line }) => ({ from, to: from + /^(?: {1,2}|\t)?/.exec(line)![0].length, insert: '' }))
    .filter(({ from, to }) => to > from);
  return changes.length > 0 ? changed(state, changes) : null;
};

/** Swaps the lines with the one above them, or below */
export const movedLines = (state: CodeState, by: -1 | 1): CodeState | null => {
  const { text } = state;
  const blocks = blocksOf(state);
  if (by === -1 ? blocks[0]!.from === 0 : blocks.at(-1)!.to === text.length) return null;
  const shift = new Map<Span, number>();
  const changes = blocks.flatMap((block): Change[] => {
    const other = lineAt(text, by === -1 ? block.from - 1 : block.to + 1);
    const line = text.slice(other.from, other.to);
    shift.set(block, by * (line.length + 1));
    return by === -1
      ? [
          { ...other, to: block.from, insert: '' },
          { from: block.to, to: block.to, insert: `\n${line}` },
        ]
      : [
          { from: block.from, to: block.from, insert: `${line}\n` },
          { from: block.to, to: other.to, insert: '' },
        ];
  });
  const shifted = (range: Range): Range => {
    const { from } = spanOf(range);
    const distance = shift.get(blocks.findLast((block) => block.from <= from)!)!;
    return { anchor: range.anchor + distance, head: range.head + distance };
  };
  return changed(state, changes, state.ranges.map(shifted));
};

/** Writes the lines once more: the cursor goes with the ones on the side that is named */
export const copiedLines = (state: CodeState, by: -1 | 1): CodeState => {
  const blocks = blocksOf(state);
  const changes = blocks.map(({ from, to }) => ({ from, to: from, insert: `${state.text.slice(from, to)}\n` }));
  const ranges = state.ranges.map(({ anchor, head }) => {
    const { from } = spanOf({ anchor, head });
    const before = changes.filter((change) => change.from <= from);
    const own = by === 1 ? before : before.slice(0, -1);
    const distance = own.reduce((sum, { insert: line }) => sum + line.length, 0);
    return { anchor: anchor + distance, head: head + distance };
  });
  return changed(state, changes, ranges);
};

export const deletedLines = (state: CodeState): CodeState => {
  const { text } = state;
  const changes = blocksOf(state).map(({ from, to }) =>
    to < text.length ? { from, to: to + 1, insert: '' } : { from: Math.max(0, from - 1), to, insert: '' },
  );
  return changed(
    state,
    changes,
    changes.map((change) => cursor(moved(change.from, changes))),
  );
};
export const selectedLines = (state: CodeState): CodeState =>
  withRanges(
    state,
    blocksOf(state).map(({ from, to }) => ({ anchor: from, head: Math.min(to + 1, state.text.length) })),
  );

// ---- Comments

/** How each language writes a comment: with one mark for the line, or with two around a text */
const COMMENTS: Record<string, [open: string, close?: string]> = {
  ts: ['//'],
  json: ['//'],
  css: ['/*', '*/'],
  html: ['<!--', '-->'],
};

/** Makes the lines a comment, or takes the marks away when all of them are one */
export const toggledComment = (state: CodeState, languageAt: (position: number) => string): CodeState | null => {
  const lines = linesIn(state).filter(({ line }, _index, all) => line.trim() !== '' || all.length === 1);
  const marks = lines.map(({ from, line }) => COMMENTS[languageAt(from + line.length - line.trimStart().length)]);
  const [first] = marks;
  if (!first || marks.some((mark) => !mark)) return null;
  const isComment = lines.every(({ line }, index) => {
    const [open, close = ''] = marks[index]!;
    return line.trim().startsWith(open) && line.trim().endsWith(close);
  });
  const least = Math.min(...lines.map(({ line }) => line.length - line.trimStart().length));
  const changes = lines.flatMap(({ from, line }, index): Change[] => {
    const [open, close] = marks[index]!;
    const end = from + line.trimEnd().length;
    if (!isComment)
      return [
        { from: from + least, to: from + least, insert: `${open} ` },
        ...(close ? [{ from: end, to: end, insert: ` ${close}` }] : []),
      ];
    const start = from + line.length - line.trimStart().length;
    const space = line.trimStart()[open.length] === ' ' ? 1 : 0;
    const closing = close ? close.length + (line.trimEnd().at(-close.length - 1) === ' ' ? 1 : 0) : 0;
    return [
      { from: start, to: start + open.length + space, insert: '' },
      ...(close ? [{ from: end - closing, to: end, insert: '' }] : []),
    ];
  });
  return changed(state, changes);
};

/** Puts the marks of a comment around what is selected, or takes them away */
export const toggledBlock = (state: CodeState, languageAt: (position: number) => string): CodeState | null => {
  const { from, to } = spanOf(mainOf(state));
  const language = languageAt(from);
  const [open, close] = language === 'html' ? ['<!--', '-->'] : ['/*', '*/'];
  if (from === to || !COMMENTS[language]) return null;
  const held = state.text.slice(from, to);
  const inside =
    held.startsWith(open) && held.endsWith(close) ? held.slice(open.length, -close.length).trim() : undefined;
  const text = inside ?? `${open} ${held} ${close}`;
  return changed(state, [{ from, to, insert: text }], [{ anchor: from, head: from + text.length }]);
};

// ---- Folding

export const folded = (state: CodeState, parts: readonly Span[]): CodeState | null => {
  if (parts.length === 0) return null;
  const folds: Span[] = [];
  for (const part of [...state.folds, ...parts].sort((a, b) => a.from - b.from || b.to - a.to))
    if (folds.length === 0 || part.from >= folds.at(-1)!.to) folds.push(part);
  const out = (position: number) => folds.find(({ from, to }) => from < position && position < to)?.from ?? position;
  return withRanges(
    { ...state, folds },
    state.ranges.map(({ anchor, head }) => ({ anchor: out(anchor), head: out(head) })),
  );
};
/** Opens the folds that begin or end on the lines of the selections, or all */
export const unfolded = (state: CodeState, all = false): CodeState | null => {
  const lines = blocksOf(state);
  const folds = all
    ? []
    : state.folds.filter(
        ({ from, to }) =>
          !lines.some((line) => (line.from <= from && from <= line.to) || (line.from <= to && to <= line.to)),
      );
  return folds.length < state.folds.length ? { ...state, folds } : null;
};

/** Puts a word in the place of what was typed of it, at each cursor that has the same before it */
export const completed = (state: CodeState, from: number, word: string): CodeState => {
  const { head } = mainOf(state);
  const typedWord = state.text.slice(from, head);
  return each(state, (span) =>
    span.from === span.to && state.text.slice(span.from - typedWord.length, span.from) === typedWord
      ? at({ from: span.from - typedWord.length, to: span.to }, word)
      : at(span, state.text.slice(span.from, span.to), span.to - span.from, 0),
  );
};

/** Puts a text from elsewhere in the place of this one. A cursor in what differs stays after as many letters */
export const withText = (state: CodeState, next: string): CodeState => {
  const change = changeBetween(state.text, next);
  const keep = (position: number): number => {
    if (position <= change.from || position >= change.to) return moved(position, [change]);
    let letters = state.text.slice(change.from, position).replace(/\s/g, '').length;
    let index = 0;
    while (letters > 0 && index < change.insert.length) if (/\S/.test(change.insert[index++]!)) letters--;
    return change.from + index;
  };
  return changed(
    state,
    [change],
    state.ranges.map(({ anchor, head }) => ({ anchor: keep(anchor), head: keep(head) })),
  );
};

/** What is typed with Tab: spaces to the next step at a cursor, and whole lines go in when there is a selection */
export const tabbed = (state: CodeState): CodeState =>
  state.ranges.some(({ anchor, head }) => anchor !== head)
    ? indented(state)
    : each(state, (span) =>
        at(span, ' '.repeat(INDENT.length - ((span.from - lineAt(state.text, span.from).from) % INDENT.length))),
      );

// ---- Selecting

const isWord = (char: string | undefined): boolean => char !== undefined && /[\p{L}\p{N}_$]/u.test(char);
export const wordAt = (text: string, position: number): Span => {
  let [from, to] = [position, position];
  while (isWord(text[from - 1])) from--;
  while (isWord(text[to])) to++;
  return { from, to };
};

/** Selects the word, and then each time the next place with the same text */
export const withNextSame = (state: CodeState): CodeState | null => {
  const { text, ranges } = state;
  if (ranges.some(({ anchor, head }) => anchor === head)) {
    const words = ranges.map((range) => wordAt(text, range.head));
    if (words.every(({ from, to }) => from === to)) return null;
    return withRanges(
      state,
      words.map(({ from, to }) => ({ anchor: from, head: to })),
    );
  }
  const { from, to } = spanOf(mainOf(state));
  const wanted = text.slice(from, to);
  const taken = new Set(ranges.map((range) => spanOf(range).from));
  const from0 = text.indexOf(wanted, to);
  const next = from0 === -1 ? text.indexOf(wanted) : from0;
  if (taken.has(next)) return null;
  return withRanges(state, [...ranges, { anchor: next, head: next + wanted.length }]);
};
export const placesOf = (text: string, wanted: string): Span[] => {
  const found: Span[] = [];
  if (!wanted) return found;
  for (let from = text.indexOf(wanted); from !== -1; from = text.indexOf(wanted, from + wanted.length))
    found.push({ from, to: from + wanted.length });
  return found;
};
export const withAllSame = (state: CodeState): CodeState | null => {
  const { from, to } = spanOf(mainOf(state));
  if (from === to) return null;
  const places = placesOf(state.text, state.text.slice(from, to));
  const main = places.findIndex((place) => place.from === from);
  if (main !== -1) places.push(...places.splice(main, 1));
  return withRanges(
    state,
    places.map((place) => ({ anchor: place.from, head: place.to })),
  );
};

/** The same column in the line above or below */
const vertical = (text: string, position: number, by: -1 | 1): number => {
  const line = lineAt(text, position);
  if (by === -1 && line.from === 0) return 0;
  if (by === 1 && line.to === text.length) return text.length;
  const other = lineAt(text, by === -1 ? line.from - 1 : line.to + 1);
  return Math.min(other.from + position - line.from, other.to);
};
export const withCursorBeside = (state: CodeState, by: -1 | 1): CodeState | null => {
  const heads = state.ranges.map(({ head }) => head);
  const next = vertical(state.text, by === -1 ? Math.min(...heads) : Math.max(...heads), by);
  return heads.includes(next) ? null : withRanges(state, [...state.ranges, cursor(next)]);
};

export type Step = 'left' | 'right' | 'word-left' | 'word-right' | 'up' | 'down' | 'start' | 'end';
const stepped = (text: string, position: number, step: Step): number => {
  const line = lineAt(text, position);
  switch (step) {
    case 'left':
      return Math.max(0, position - (/[\uDC00-\uDFFF]/.test(text[position - 1] ?? '') ? 2 : 1));
    case 'right':
      return Math.min(text.length, position + (/[\uD800-\uDBFF]/.test(text[position] ?? '') ? 2 : 1));
    case 'word-left':
      return position - /(?:[\p{L}\p{N}_$]+|[^\p{L}\p{N}_$\s]+|^)\s*$/u.exec(text.slice(0, position))![0].length;
    case 'word-right':
      return position + /^\s*(?:[\p{L}\p{N}_$]+|[^\p{L}\p{N}_$\s]+|$)/u.exec(text.slice(position))![0].length;
    case 'up':
      return vertical(text, position, -1);
    case 'down':
      return vertical(text, position, 1);
    case 'start': {
      // To the first word of the line, and from there to its very start
      const first = line.from + indentationOf(text, position).length;
      return position === first ? line.from : first;
    }
    case 'end':
      return line.to;
  }
};
/** Moves every cursor. With `extend` the selections grow with them */
export const stepAll = (state: CodeState, step: Step, extend: boolean): CodeState =>
  withRanges(
    state,
    state.ranges.map((range) => {
      const { from, to } = spanOf(range);
      const collapses = !extend && from !== to && (step === 'left' || step === 'right');
      const head = collapses ? (step === 'left' ? from : to) : stepped(state.text, range.head, step);
      return { anchor: extend ? range.anchor : head, head };
    }),
  );

// ---- Undo

/** How long a pause may be between two letters that one step takes back */
const PAUSE = 500;
const MOST = 300;

/** What a text was before each change. Letters that are typed one after another are one step */
export const createHistory = () => {
  let done: CodeState[] = [];
  let undone: CodeState[] = [];
  let last = { kind: '', time: 0, head: -1 };
  const step = (from: CodeState[], to: CodeState[], now: CodeState): CodeState | undefined => {
    const next = from.pop();
    if (next) to.push(now);
    last = { kind: '', time: 0, head: -1 };
    return next;
  };
  return {
    /** `kind` is what is done: only a letter after a letter, or a deletion after another, goes with the one before */
    record: (before: CodeState, after: CodeState, kind: string, time = Date.now()): void => {
      const goesOn = kind !== '' && kind === last.kind && time - last.time < PAUSE && mainOf(before).head === last.head;
      if (!goesOn) done.push(before);
      if (done.length > MOST) done.shift();
      undone = [];
      last = { kind, time, head: mainOf(after).head };
    },
    undo: (now: CodeState): CodeState | undefined => step(done, undone, now),
    redo: (now: CodeState): CodeState | undefined => step(undone, done, now),
  };
};
export type History = ReturnType<typeof createHistory>;

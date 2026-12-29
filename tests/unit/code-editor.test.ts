import { describe, expect, test } from 'bun:test';
import {
  changeBetween,
  closedTag,
  completed,
  copiedLines,
  createHistory,
  cursor,
  deletedBack,
  deletedForward,
  deletedLines,
  folded,
  indented,
  insert,
  lineBelow,
  movedLines,
  newLine,
  outdented,
  stateOf,
  stepAll,
  toggledBlock,
  toggledComment,
  typed,
  unfolded,
  withAllSame,
  withCursorBeside,
  withNextSame,
  withRanges,
  withText,
  type CodeState,
} from '../../src/app/editor/models/CodeState.js';
import { linesOf, rowsOf, type Mark, type Row } from '../../src/app/editor/services/CodeLines.js';
import {
  foldsAt,
  fromShown,
  pairAt,
  partAround,
  shownText,
  structureOf,
  toShown,
} from '../../src/app/editor/services/CodeStructure.js';
import { languageAt, pieces } from '../../src/app/editor/services/Highlight.js';

/** `a|b` has a cursor, and `a[b|]` a selection whose cursor is at its end. The last one is the main one */
const read = (written: string): CodeState => {
  let text = '';
  let anchor: number | undefined;
  const ranges = [];
  for (const char of written) {
    if (char === '«') anchor = text.length;
    else if (char === '|') {
      ranges.push({ anchor: anchor ?? text.length, head: text.length });
      anchor = undefined;
    } else if (char !== '»') text += char;
  }
  return stateOf(text, ...ranges);
};
const show = (state: CodeState | null): string | null => {
  if (!state) return null;
  const marks = state.ranges.flatMap(({ anchor, head }) =>
    anchor === head
      ? [{ at: head, mark: '|', order: 1 }]
      : head > anchor
        ? [
            { at: anchor, mark: '«', order: 2 },
            { at: head, mark: '|»', order: 0 },
          ]
        : [
            { at: head, mark: '«|', order: 2 },
            { at: anchor, mark: '»', order: 0 },
          ],
  );
  let { text } = state;
  for (const { at, mark } of marks.sort((a, b) => b.at - a.at || b.order - a.order))
    text = text.slice(0, at) + mark + text.slice(at);
  return text;
};
const ts = (code: string) => structureOf(code, pieces(code, 'ts'));

describe('typing', () => {
  test('a bracket brings the other one, and the other one is gone over', () => {
    const opened = typed(read('load|'), '(')!;
    expect(show(opened)).toBe('load(|)');
    expect(show(typed(opened, ')'))).toBe('load()|');
    expect(show(typed(insert(opened, 'id'), ')'))).toBe('load(id)|');
    // One that was typed by hand is no closing bracket of ours
    expect(typed(read('load(|)'), ')')).toBeNull();
  });
  test('a quote does the same, and not after a letter', () => {
    expect(show(typed(read('const a = |;'), "'"))).toBe("const a = '|';");
    expect(typed(read('don|'), "'")).toBeNull();
    expect(show(typed(read('html|'), '`'))).toBe('html`|`');
    expect(typed(read('|name'), "'")).toBeNull();
  });
  test('around a selection, both go around it', () => {
    expect(show(typed(read('a «b|» c'), '('))).toBe('a («b|») c');
    expect(show(typed(read('«a|» «b|»'), '"'))).toBe('"«a|»" "«b|»"');
  });
  test('Backspace takes both brackets, and a step of indentation', () => {
    expect(show(deletedBack(read('load(|)')))).toBe('load|');
    expect(show(deletedBack(read('    |a')))).toBe('  |a');
    expect(show(deletedBack(read('   |a')))).toBe('  |a');
    expect(deletedBack(read('ab|'))).toBeNull();
    expect(show(deletedBack(read('ab| cd|'), true))).toBe('a| c|');
    expect(show(deletedBack(read('😀|'), true))).toBe('|');
    expect(show(deletedForward(read('|😀b|cd')))).toBe('|b|d');
  });
  test('a new line is as far in as what it follows', () => {
    expect(show(newLine(read('  a;|')))).toBe('  a;\n  |');
    expect(show(newLine(read('if (a) {|}')))).toBe('if (a) {\n  |\n}');
    expect(show(newLine(read('  f(() => {|')))).toBe('  f(() => {\n    |');
    expect(show(newLine(read('  const a = html`|`;')))).toBe('  const a = html`\n    |\n  `;');
    expect(show(newLine(read('<ul class="teas">|</ul>')))).toBe('<ul class="teas">\n  |\n</ul>');
    expect(show(newLine(read('<b @click=${() => a(1)}>|')))).toBe('<b @click=${() => a(1)}>\n  |');
    expect(show(newLine(read('  <br>|')))).toBe('  <br>\n  |');
    expect(show(newLine(read('const a =|')))).toBe('const a =\n  |');
    expect(show(newLine(read('a |  b')))).toBe('a\n|b');
    expect(show(newLine(read('a\n    |')))).toBe('a\n\n    |');
  });
  test('a tag is closed in a page', () => {
    expect(show(closedTag(read('<p class="a"|')))).toBe('<p class="a">|</p>');
    expect(closedTag(read('<br|'))).toBeNull();
    expect(closedTag(read('a |'))).toBeNull();
  });
  test('a text for each cursor', () => {
    expect(show(insert(read('a| b|'), 'x'))).toBe('ax| bx|');
    expect(show(insert(read('a| b|'), '1\n2'))).toBe('a1| b2|');
  });
});

describe('lines', () => {
  test('go in and out', () => {
    expect(show(indented(read('«a\n\nb|»')))).toBe('  «a\n\n  b|»');
    expect(show(indented(read('a|b')))).toBe('  a|b');
    expect(show(outdented(read('    a\n «b|»')))).toBe('    a\n«b|»');
    expect(outdented(read('a|'))).toBeNull();
  });
  test('move, are copied and go', () => {
    expect(show(movedLines(read('a\nb|\nc'), -1))).toBe('b|\na\nc');
    expect(show(movedLines(read('a|\nb\nc'), 1))).toBe('b\na|\nc');
    expect(show(movedLines(read('«a\nb|»\nc'), 1))).toBe('c\n«a\nb|»');
    expect(movedLines(read('a|\nb'), -1)).toBeNull();
    expect(show(copiedLines(read('a|\nb'), 1))).toBe('a\na|\nb');
    expect(show(copiedLines(read('a|\nb'), -1))).toBe('a|\na\nb');
    expect(show(deletedLines(read('a\nb|\nc')))).toBe('a\n|c');
    expect(show(deletedLines(read('a\nb|')))).toBe('a|');
    expect(show(lineBelow(read('  a|b\nc')))).toBe('  ab\n  |\nc');
  });
});

describe('comments', () => {
  const code = 'const a = html`\n  <p>${b}</p>\n`;\nconst c = css`\n  p { color: red; }\n`;';
  const at = (position: number) => languageAt(code, 'ts', position);
  test('are written as the language does that is there', () => {
    expect([at(2), at(code.indexOf('<p>')), at(code.indexOf('b}')), at(code.indexOf('red'))]).toEqual([
      'ts',
      'html',
      'ts',
      'css',
    ]);
    const line = (part: string) => toggledComment(stateOf(code, cursor(code.indexOf(part))), at)!.text;
    expect(line('const a')).toContain('// const a');
    expect(line('<p>')).toContain('  <!-- <p>${b}</p> -->');
    expect(line('red')).toContain('/* p { color: ');
  });
  test('go again', () => {
    const ts = () => 'ts';
    expect(show(toggledComment(read('  a|\n  b'), ts))).toBe('  // a|\n  b');
    expect(show(toggledComment(read('  // a|\n  b'), ts))).toBe('  a|\n  b');
    expect(show(toggledComment(read('  <!-- a -->|'), () => 'html'))).toBe('  a|');
    expect(show(toggledBlock(read('a «b|» c'), ts))).toBe('a «/* b */|» c');
    expect(show(toggledBlock(read('a «/* b */|» c'), ts))).toBe('a «b|» c');
  });
});

describe('selections', () => {
  test('the same text, one after another and all at once', () => {
    const word = withNextSame(read('te|a, tea, tea'))!;
    expect(show(word)).toBe('«tea|», tea, tea');
    expect(show(withNextSame(word))).toBe('«tea|», «tea|», tea');
    expect(show(withAllSame(word))).toBe('«tea|», «tea|», «tea|»');
  });
  test('cursors above and below, and their steps', () => {
    const two = withCursorBeside(read('ab|c\ndef'), 1)!;
    expect(show(two)).toBe('ab|c\nde|f');
    expect(show(stepAll(two, 'end', true))).toBe('ab«c|»\nde«f|»');
    expect(show(stepAll(two, 'word-left', false))).toBe('|abc\n|def');
    expect(show(stepAll(read('  a|b'), 'start', false))).toBe('  |ab');
    expect(show(stepAll(read('  |ab'), 'start', false))).toBe('|  ab');
  });
  test('ranges that meet are one', () => {
    expect(show(stepAll(read('a|b|'), 'left', false))).toBe('|a|b');
    expect(show(stepAll(read('|a|b'), 'start', false))).toBe('|ab');
  });
});

describe('undo', () => {
  test('letters go together, and a pause or another kind parts them', () => {
    const history = createHistory();
    const a = read('|');
    const b = insert(a, 't');
    const c = insert(b, 'e');
    const d = insert(c, 'a');
    const e = newLine(d);
    history.record(a, b, 'type', 0);
    history.record(b, c, 'type', 100);
    history.record(c, d, 'type', 5000);
    history.record(d, e, '', 5100);
    expect(show(history.undo(e)!)).toBe('tea|');
    expect(show(history.undo(d)!)).toBe('te|');
    expect(show(history.undo(c)!)).toBe('|');
    expect(history.undo(a)).toBeUndefined();
    expect(show(history.redo(a)!)).toBe('te|');
  });
  test('what the browser did is found again', () => {
    expect(changeBetween('aab', 'aaab', 2)).toEqual({ from: 1, to: 1, insert: 'a' });
    expect(changeBetween('one two', 'one', 3)).toEqual({ from: 3, to: 7, insert: '' });
    expect(changeBetween('abc', 'xbc', 1)).toEqual({ from: 0, to: 1, insert: 'x' });
  });
});

describe('structure', () => {
  const code = "f({\n  a: ')',\n  b: html`\n    <ul>\n      <li>x</li>\n    </ul>\n  `,\n});\n/* a\n b */\n";
  test('brackets in a text are none', () => {
    const { brackets } = ts(code);
    expect(
      brackets.map(({ open, close }) => code.slice(open.from, open.to) + code.slice(close.from, close.to)),
    ).toEqual(['{}', '()']);
    expect(pairAt(ts('a(b)'), 4)?.open.from).toBe(1);
  });
  test('objects, elements and comments fold', () => {
    const { folds } = ts(code);
    const lines = [...folds].map(([line, { from, to }]) => [
      code.slice(line).split('\n')[0]!.trim(),
      code[from - 1],
      code[to],
    ]);
    expect(lines).toEqual([
      ['f({', '{', '}'],
      ['<ul>', '>', '<'],
      ['/* a', '*', '*'],
    ]);
  });
  test('a fold shows one character in its place', () => {
    const folds = [{ from: 3, to: 60 }];
    const text = `abc${'x'.repeat(57)}def`;
    expect(shownText(text, folds)).toBe('abc…def');
    expect([0, 3, 60, 63].map((position) => toShown(folds, position))).toEqual([0, 3, 4, 7]);
    expect([0, 3, 4, 7].map((position) => fromShown(folds, position))).toEqual([0, 3, 60, 63]);
  });
  test('the part around a selection grows', () => {
    const text = 'f(a, [b])';
    const first = partAround(ts(text), { from: 6, to: 6 })!;
    expect(text.slice(first.from, first.to)).toBe('b');
    const next = partAround(ts(text), first)!;
    expect(text.slice(next.from, next.to)).toBe('[b]');
  });
});

test('the pieces are the text, whatever it is', () => {
  for (const language of ['ts', 'tsx', 'html', 'css', 'json', 'sh', 'yaml', 'unknown'])
    for (const code of [
      '',
      '`${',
      'html`<a ${`${b}`} c="${d',
      '/* a',
      "'",
      '<',
      '</',
      '<a "',
      '}',
      'a: b;}',
      '\\',
      'const a = <T,>(b: T) => {',
    ])
      expect(
        pieces(code, language)
          .map(([text]) => text)
          .join(''),
      ).toBe(code);
});

describe('rows', () => {
  const code = 'a({\n  b,\n  c,\n}, [\n  d\n]);\ne';
  const made = (state: CodeState, marks: Mark[] = [], before: Row[] = []) =>
    rowsOf(
      {
        lines: linesOf(pieces(state.text, 'ts'), []),
        marks,
        folds: state.folds,
        foldable: ts(state.text).folds,
        cursors: [0],
      },
      before,
    );
  const textOf = (rows: Row[]) => rows.map(({ parts }) => parts.map(([text]) => text).join(''));
  test('show the code, and one character for what is folded', () => {
    expect(textOf(made(stateOf(code)))).toEqual(code.split('\n'));
    const all = folded(stateOf(code), foldsAt(ts(code)))!;
    const rows = made(all);
    expect(textOf(rows)).toEqual(shownText(code, all.folds).split('\n'));
    expect(textOf(rows)).toEqual(['a({…}, […]);', 'e']);
    expect(rows.map(({ step, fold }) => [step, fold])).toEqual([
      [1, 'closed'],
      [6, ''],
    ]);
  });
  test('have the marks, also one that is folded away', () => {
    const at = code.indexOf('c,');
    const mark = { from: at, to: at + 1, look: 'error' };
    const rows = made(stateOf(code), [mark]);
    expect(rows[2]!.parts).toContainEqual(['c', ' error'.trim()]);
    expect(rows.map(({ problem }) => problem)).toEqual(['', '', 'error', '', '', '', '']);
    expect(made(folded(stateOf(code), foldsAt(ts(code)))!, [mark])[0]!.problem).toBe('error');
  });
  test('stay the same objects where nothing changed', () => {
    const lines = linesOf(pieces(code, 'ts'), []);
    const next = linesOf(pieces(code.replace('c,', 'c, x,\n  y,'), 'ts'), lines);
    expect(next.map((line) => lines.indexOf(line))).toEqual([0, 1, -1, -1, 3, 4, 5, 6]);
    expect(new Set(next.map(({ id }) => id)).size).toBe(8);
  });
});

describe('folds in the state', () => {
  const code = 'a({\n  b\n});';
  const closed = folded(stateOf(code, cursor(6)), foldsAt(ts(code), [{ from: 4, to: 7 }]))!;
  test('put the cursor before them, and open when it goes in', () => {
    expect(closed.folds).toEqual([{ from: 3, to: 8 }]);
    expect(closed.ranges).toEqual([cursor(3)]);
    expect(withRanges(closed, [cursor(5)]).folds).toEqual([]);
    expect(unfolded(closed)!.folds).toEqual([]);
  });
  test('stay around typing, and go with a deletion', () => {
    expect(insert(closed, 'x').folds).toEqual([{ from: 4, to: 9 }]);
    expect(insert(withRanges(closed, [cursor(8)]), 'x').folds).toEqual([{ from: 3, to: 8 }]);
    expect(deletedBack(withRanges(closed, [cursor(8)]))!.text).toBe('a({});');
  });
});

test('a text from elsewhere keeps the cursor by the letters before it', () => {
  expect(show(withText(read('const a={b:1|}'), 'const a = { b: 1 };'))).toBe('const a = { b: 1| };');
});
test('a word goes to each cursor that has the same before it', () => {
  expect(show(completed(read('c| a.le| b.le|'), 9, 'length'))).toBe('c| a.length| b.length|');
});

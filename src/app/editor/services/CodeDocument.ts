/** The file that is open: its code, what is known of it, and what the reader did to it */
import { batch, computed, signal, untrack } from 'thane';
import { linesOf, rowsOf, type CodeLine, type Mark, type Row } from './CodeLines.js';
import { foundIn, NO_QUERY, type Query } from './CodeSearch.js';
import {
  changeBetween,
  createHistory,
  lineAt,
  mainOf,
  moved,
  placesOf,
  spanOf,
  stateOf,
  withText,
  type CodeState,
  type History,
  type Span,
} from '../models/CodeState.js';
import { pairAt, shownText, structureOf } from './CodeStructure.js';
import type { Problem } from '../components/CodeTip.js';
import { languageAt, pieces } from './Highlight.js';

/** A problem, where the text has it now */
export interface Spot extends Span {
  problem: Problem;
}

const LANGUAGES: Record<string, string> = { js: 'ts', mjs: 'ts', jsx: 'tsx', svg: 'html', yml: 'yaml' };
const languageOf = (file: string): string => {
  const ending = file.slice(file.lastIndexOf('.') + 1);
  return LANGUAGES[ending] ?? ending;
};
/** A text from Windows has two signs at the end of a line, and a field of a page has one */
const plain = (text: string): string => text.replace(/\r\n?/g, '\n');

export const positionOf = (text: string, line: number, column: number): number => {
  let from = 0;
  for (let index = 1; index < line; index++) {
    const end = text.indexOf('\n', from);
    if (end === -1) break;
    from = end + 1;
  }
  return Math.min(from + Math.max(0, column - 1), lineAt(text, from).to);
};
const spotsOf = (problems: readonly Problem[], text: string): Spot[] =>
  problems.map((problem) => {
    const from = positionOf(text, problem.line ?? 1, problem.column ?? 1);
    const end = lineAt(text, from).to;
    const word = /^[\w$]+/.exec(text.slice(from, end));
    return { from, to: word ? from + word[0].length : end, problem };
  });

export interface DocumentSource {
  file: () => string;
  text: () => string;
  problems: () => readonly Problem[];
  /** The reader changed the text */
  change: (text: string) => void;
}

export const createDocument = (source: DocumentSource) => {
  const file = signal(untrack(source.file));
  const state = signal<CodeState>(stateOf(plain(untrack(source.text))));
  /** What the files were like when they were last open */
  const known = new Map<string, { state: CodeState; history: History }>();
  let history = createHistory();

  const text = computed(() => state().text);
  const language = computed(() => languageOf(file()));
  const coloured = computed(() => pieces(text(), language()));
  const structure = computed(() => structureOf(text(), coloured()));
  const spots = signal<Spot[]>([]);

  const query = signal<Query>(NO_QUERY);
  const isSearching = signal(false);
  const found = computed(() => (isSearching() ? foundIn(text(), query()) : []));
  /** Which of the found places is selected, from 1 */
  const foundNow = computed(() => {
    const { from, to } = spanOf(mainOf(state()));
    return found().findIndex((place) => place.from === from && place.to === to) + 1;
  });
  /** The other places with the text that is selected, when they are not too many to mean something */
  const same = computed((): Span[] => {
    const now = state();
    const selection = spanOf(mainOf(now));
    const wanted = now.text.slice(selection.from, selection.to);
    if (isSearching() || now.ranges.length > 1 || wanted.length > 200 || !/^[^\n]*\S[^\n]*$/.test(wanted)) return [];
    const places = placesOf(now.text, wanted);
    return places.length > 100 ? [] : places.filter(({ from }) => from !== selection.from);
  });
  const marks = computed((): Mark[] => {
    const { ranges } = state();
    const { anchor, head } = ranges.at(-1)!;
    const pair = anchor === head && ranges.length === 1 ? pairAt(structure(), head) : undefined;
    return [
      ...spots().map(({ from, to, problem }) => ({ from, to, look: problem.severity })),
      ...found().map(({ from, to }, index) => ({ from, to, look: index === foundNow() - 1 ? 'found-now' : 'found' })),
      ...same().map(({ from, to }) => ({ from, to, look: 'same' })),
      ...(pair ? [pair.open, pair.close].map(({ from, to }) => ({ from, to, look: 'pair' })) : []),
    ].sort((a, b) => a.from - b.from);
  });

  let lines: CodeLine[] = [];
  let rows: Row[] = [];
  const codeLines = computed(() => (lines = linesOf(coloured(), lines)));

  /** Another text or another selection. The problems stay with their words until the next ones come */
  const take = (next: CodeState): void => {
    const before = state();
    batch(() => {
      if (next.text !== before.text && spots().length > 0) {
        const change = changeBetween(before.text, next.text);
        spots(
          spots()
            .filter(({ from, to }) => from === to || !(change.from <= from && to <= change.to))
            .map((spot) => ({ ...spot, from: moved(spot.from, [change]), to: moved(spot.to, [change]) })),
        );
      }
      state(next);
    });
  };

  return {
    file,
    state,
    text,
    language,
    structure,
    spots,
    query,
    isSearching,
    found,
    foundNow,
    /** The code as it shows, with one sign for each part that is folded */
    shown: computed(() => shownText(text(), state().folds)),
    count: computed(() => codeLines().length),
    rows: computed(
      () =>
        (rows = rowsOf(
          {
            lines: codeLines(),
            marks: marks(),
            folds: state().folds,
            foldable: structure().folds,
            cursors: state().ranges.map(({ head }) => head),
          },
          rows,
        )),
    ),
    languageAt: (position: number) => languageAt(text(), language(), position),
    /** The problems that begin in a part of the text */
    problemsIn: (from: number, to: number): Problem[] =>
      spots()
        .filter((spot) => from <= spot.from && spot.from <= to)
        .map(({ problem }) => problem),

    /** The file or its text is another one: from outside, or as `change` told */
    follow: (): void => {
      const [name, next] = [source.file(), plain(source.text())];
      untrack(() => {
        if (name === file()) {
          if (next === text()) return;
          const after = withText(state(), next);
          history.record(state(), after, '');
          return take(after);
        }
        known.set(file(), { state: state(), history });
        const old = known.get(name);
        const isSame = old?.state.text === next;
        history = isSame ? old!.history : createHistory();
        batch(() => {
          file(name);
          state(isSame ? old!.state : stateOf(next));
        });
      });
    },
    /** Other problems: they are of the text as it is now */
    check: (): void => {
      const problems = source.problems();
      untrack(() => spots(spotsOf(problems, plain(source.text()))));
    },
    /** What the reader did. `kind` says whether it goes with what came before, as one letter with the next */
    edit: (next: CodeState | null, kind = ''): boolean => {
      const before = state();
      if (!next) return false;
      take(next);
      if (next.text !== before.text) {
        history.record(before, next, kind);
        source.change(next.text);
      }
      return true;
    },
    undo: (by: -1 | 1): void => {
      const before = state();
      const next = by === -1 ? history.undo(before) : history.redo(before);
      if (!next) return;
      const change = changeBetween(before.text, next.text);
      const folds = before.folds
        .filter(({ from, to }) => to <= change.from || from >= change.to)
        .map(({ from, to }) => ({ from: moved(from, [change]), to: moved(to, [change]) }));
      take({ ...next, folds });
      source.change(next.text);
    },
  };
};
export type CodeDocument = ReturnType<typeof createDocument>;

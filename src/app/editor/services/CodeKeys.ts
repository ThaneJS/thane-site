/** The keys that change a code or its selections. They are those of VS Code */
import {
  copiedLines,
  cursor,
  deletedLines,
  folded,
  indented,
  lineBelow,
  mainOf,
  movedLines,
  outdented,
  selectedLines,
  spanOf,
  stepAll,
  tabbed,
  toggledBlock,
  toggledComment,
  unfolded,
  withAllSame,
  withCursorBeside,
  withNextSame,
  withRanges,
  lineAt,
  type CodeState,
  type Step,
} from '../models/CodeState.js';
import { foldsAt, pairAt, partAround, type Structure } from './CodeStructure.js';

/** What an edit may want to know of the code */
export interface Known {
  structure: Structure;
  languageAt: (position: number) => string;
}
type Edit = (state: CodeState, known: Known) => CodeState | null;

const isMac = typeof navigator !== 'undefined' && /Mac|iP(?:hone|ad)/.test(navigator.platform);
const SIGNS: Record<string, string> = { BracketLeft: '[', BracketRight: ']', Backslash: '\\', Slash: '/', Space: ' ' };

/** Ctrl, and Cmd on a Mac, where a click with Ctrl is that of the right button */
export const isMod = ({ ctrlKey, metaKey }: KeyboardEvent | MouseEvent): boolean => (isMac ? metaKey : ctrlKey);

/** A key by its name, as `Mod-Shift-k` */
export const nameOf = (event: KeyboardEvent): string => {
  const { key, code, altKey, shiftKey, ctrlKey } = event;
  // What a key types with Alt or Shift is another sign on each keyboard, and its place is not
  const sign = SIGNS[code] ?? (code.startsWith('Key') ? code.slice(3).toLowerCase() : key);
  const plain = /^[a-z/]$/i.test(key) && !altKey ? key.toLowerCase() : sign;
  return [
    ...(isMod(event) ? ['Mod'] : []),
    ...(isMac && ctrlKey ? ['Ctrl'] : []),
    ...(altKey ? ['Alt'] : []),
    ...(shiftKey ? ['Shift'] : []),
    key.length > 1 ? key : plain,
  ].join('-');
};

const linesOfRanges = ({ text, ranges }: CodeState) => ranges.map(({ head }) => lineAt(text, head));

export const EDITS: Record<string, Edit> = {
  'Tab': tabbed,
  'Shift-Tab': outdented,
  'Mod-]': indented,
  'Mod-[': outdented,
  'Mod-Enter': lineBelow,
  'Mod-/': (state, { languageAt }) => toggledComment(state, languageAt),
  'Mod-Shift-/': (state, { languageAt }) => toggledComment(state, languageAt),
  'Alt-Shift-a': (state, { languageAt }) => toggledBlock(state, languageAt),
  'Alt-ArrowUp': (state) => movedLines(state, -1),
  'Alt-ArrowDown': (state) => movedLines(state, 1),
  'Alt-Shift-ArrowUp': (state) => copiedLines(state, -1),
  'Alt-Shift-ArrowDown': (state) => copiedLines(state, 1),
  'Mod-Shift-k': deletedLines,
  'Alt-l': selectedLines,
  'Mod-d': withNextSame,
  'Mod-Shift-l': withAllSame,
  'Mod-Alt-ArrowUp': (state) => withCursorBeside(state, -1),
  'Mod-Alt-ArrowDown': (state) => withCursorBeside(state, 1),
  'Mod-i': (state, { structure }) => {
    const parts = state.ranges.map(
      (range) => partAround(structure, spanOf(range)) ?? { from: 0, to: state.text.length },
    );
    return withRanges(
      state,
      parts.map(({ from, to }) => ({ anchor: from, head: to })),
    );
  },
  'Mod-Shift-\\': (state, { structure }) => {
    const { head } = mainOf(state);
    const pair = pairAt(structure, head);
    if (!pair) return null;
    const isOpen = pair.open.from === head || pair.open.to === head;
    return withRanges(state, [cursor(isOpen ? pair.close.to : pair.open.from)]);
  },
  'Mod-Shift-[': (state, { structure }) => folded(state, foldsAt(structure, linesOfRanges(state))),
  'Mod-Shift-]': (state) => unfolded(state),
  'Mod-Alt-[': (state, { structure }) => folded(state, foldsAt(structure)),
  'Mod-Alt-]': (state) => unfolded(state, true),
  'Home': (state) => stepAll(state, 'start', false),
  'Shift-Home': (state) => stepAll(state, 'start', true),
};

/** How the cursors move together: with one, the browser moves it */
const STEPS: Record<string, Step> = {
  'ArrowLeft': 'left',
  'ArrowRight': 'right',
  'ArrowUp': 'up',
  'ArrowDown': 'down',
  'End': 'end',
  'Mod-ArrowLeft': isMac ? 'start' : 'word-left',
  'Mod-ArrowRight': isMac ? 'end' : 'word-right',
  'Alt-ArrowLeft': 'word-left',
  'Alt-ArrowRight': 'word-right',
};
export const editOf = (name: string, isOne: boolean): Edit | undefined => {
  const step = isOne ? undefined : STEPS[name.replace('Shift-', '')];
  return step ? (state) => stepAll(state, step, name.includes('Shift-')) : EDITS[name];
};

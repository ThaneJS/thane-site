/**
 * An editor for code. The page's own text field has the text, the cursor and the keyboard, with its letters
 * transparent; the same code lies under it in its colours. So typing, touch, input methods and screen readers work as
 * in any field, and this adds what a code needs.
 */
import { batch, computed, defineComponent, effect, html, onCleanup, ref, repeat, signal, untrack, when } from 'thane';
import type { Completions, Description, Place } from '../../../playground/compiler/contract.js';
import { createDocument, positionOf } from '../services/CodeDocument.js';
import styles from './CodeEditor.css';
import { createGeometry, type Box } from '../services/CodeGeometry.js';
import { editOf, isMod, nameOf } from '../services/CodeKeys.js';
import { nextOf, replaced } from '../services/CodeSearch.js';
import {
  changeBetween,
  changed,
  closedTag,
  completed,
  cursor,
  deletedBack,
  deletedForward,
  deletedLines,
  folded,
  insert,
  lineAt,
  mainOf,
  newLine,
  spanOf,
  stepAll,
  typed,
  withRanges,
  type CodeState,
  type Range,
} from '../models/CodeState.js';
import { foldsAt, fromShown, structureOf, toShown } from '../services/CodeStructure.js';
import { CodeTip, type Problem } from './CodeTip.js';
import { pieces } from '../services/Highlight.js';
import { createHover, type Subject } from '../services/Hover.js';
import { LinePanel } from './LinePanel.js';
import { SearchPanel } from './SearchPanel.js';
import { SuggestionList } from './SuggestionList.js';
import { createSuggestions } from '../services/Suggestions.js';

export type { Problem } from './CodeTip.js';

/** Who knows the types of the code */
export interface CodeHelp {
  complete: (file: string, text: string, position: number) => Promise<Completions>;
  describe: (file: string, text: string, position: number) => Promise<Description | null>;
  define: (file: string, text: string, position: number) => Promise<Place | null>;
}
/** Where to go in the open file. A new object each time, so that the same place can be asked for again */
export type Target = { line: number; column: number } | { position: number };

interface CodeEditorProps {
  /** Its ending says the language. The cursor, the folds and the steps to undo are kept for each file */
  file: string;
  text: string;
  change: (text: string) => void;
  problems?: Problem[];
  /** Long lines go on in the next */
  wrap?: boolean;
  target?: Target | null;
  help?: CodeHelp;
  /** Shows the place where a name comes from */
  go?: (place: Place) => void;
}

/** How long Escape lets the next Tab leave the editor */
const LEAVING = 2000;
/** So many rows are put on the page, or taken from it, at once */
const ROWS = 60;

export const CodeEditor = defineComponent<CodeEditorProps>(({ props }) => {
  const frame = ref<HTMLElement>();
  const page = ref<HTMLElement>();
  const list = ref<HTMLElement>();
  const field = ref<HTMLTextAreaElement>();

  const code = createDocument({
    file: () => props.file,
    text: () => props.text,
    problems: () => props.problems ?? [],
    change: (text) => props.change(text),
  });
  const { state, edit } = code;
  /** The rows that are on the page: those in view, and some around them. Lines that wrap have no height to count with */
  const first = signal(0);
  const last = signal(ROWS);
  const isWrapped = computed(() => props.wrap ?? false);
  const rows = computed(() => (isWrapped() ? code.rows() : code.rows().slice(first(), last())));
  const above = computed(() => {
    const before = isWrapped() ? [] : code.rows().slice(0, first());
    return { rows: before.length, lines: before.reduce((sum, { step }) => sum + step, 0) };
  });
  const below = computed(() => code.rows().length - above().rows - rows().length);
  /** The widest line, which is as wide as the page of the code */
  const widest = computed(() => {
    if (isWrapped()) return '';
    const { parts } = code.rows().reduce((most, row) => (row.width > most.width ? row : most));
    return parts.map(([text]) => text).join('');
  });
  const geometry = createGeometry({ list: () => list.el, first: () => above().rows, text: code.shown });
  const panel = signal<'search' | 'line' | null>(null);
  const asked = signal(0);
  /** Tab goes to the next field, and does not indent */
  const isTabFree = signal(false);
  /** Goes up when the code is somewhere else on the screen */
  const placed = signal(0);
  const digits = computed(() => Math.max(2, String(code.count()).length));

  // ---- Places on the screen

  const boxAt = (position: number): Box => geometry.boxAt(toShown(state().folds, position));
  const positionAt = (x: number, y: number, between = true): number | undefined => {
    const shown = geometry.positionAt(x, y, between);
    return shown === undefined ? undefined : fromShown(state().folds, shown);
  };
  /** Puts the rows on the page that are in view now */
  const look = () => {
    const { scrollTop, clientHeight } = frame.el;
    const row = scrollTop / geometry.lineHeight();
    const count = clientHeight / geometry.lineHeight();
    batch(() => {
      first(Math.max(0, Math.floor(row / ROWS - 0.5) * ROWS));
      last(Math.ceil((row + count) / ROWS + 0.5) * ROWS);
      placed(untrack(placed) + 1);
    });
  };
  /** Scrolls as far as the cursor shows. `centre` is for a place that was not on the screen */
  const reveal = (centre = false) => {
    let box = boxAt(mainOf(state()).head);
    const { left, top } = frame.el.getBoundingClientRect();
    const { clientWidth, clientHeight } = frame.el;
    const [over, under] = [box.top - top - 12, box.bottom - top - clientHeight + 12];
    if (over < 0 || under > 0)
      frame.el.scrollTop += centre ? box.top - top - clientHeight / 2 : over < 0 ? over : under;
    look();
    // Only now is its row surely there to measure
    box = boxAt(mainOf(state()).head);
    const start = left + list.el.querySelector('code')!.offsetLeft;
    const [before, after] = [box.left - start - 8, box.left - left - clientWidth + 18];
    if (before < 0 || after > 0) frame.el.scrollLeft += before < 0 ? before : after;
  };
  const act = (next: CodeState | null, kind?: string): boolean => {
    const isDone = edit(next, kind);
    if (isDone) reveal();
    return isDone;
  };
  const select = (ranges: Range[], centre = false) => {
    edit(withRanges(state(), ranges));
    reveal(centre);
  };
  /** What is selected besides what the field itself shows: its boxes on the page */
  const others = computed((): (Box & { isCursor: boolean })[] => {
    placed();
    const { ranges, folds } = state();
    if (ranges.length < 2) return [];
    const { left, top } = page.el.getBoundingClientRect();
    const boxes = ranges.slice(0, -1).flatMap((range) => {
      const { from, to } = spanOf(range);
      const own = from === to ? [] : geometry.boxesOf(toShown(folds, from), toShown(folds, to));
      return [...own.map((box) => ({ ...box, isCursor: false })), { ...boxAt(range.head), isCursor: true }];
    });
    return boxes.map((box) => ({
      isCursor: box.isCursor,
      left: box.left - left,
      right: box.right - left,
      top: box.top - top,
      bottom: box.bottom - top,
    }));
  });

  // ---- Suggestions, and what is known of a word

  const isTyped = () => code.language() === 'ts' && props.help !== undefined;
  const suggestions = createSuggestions(
    async () => (isTyped() ? props.help!.complete(code.file(), code.text(), mainOf(state()).head) : null),
    (from) => {
      const { anchor, head } = mainOf(state());
      return anchor === head && head >= from ? code.text().slice(from, head) : null;
    },
    (from, name) => act(completed(state(), from, name)),
  );
  const wordBox = (): Box => {
    placed();
    return boxAt(suggestions.from());
  };
  const define = async (position: number) => {
    const place = isTyped() ? await props.help!.define(code.file(), code.text(), position) : null;
    if (place) props.go?.(place);
  };

  const hover = createHover(
    async (position) => (isTyped() ? props.help!.describe(code.file(), code.text(), position) : null),
    boxAt,
  );
  /** What there is to say of a line, by the element that marks it */
  const lineOf = (mark: Element): Subject | null => {
    const start = geometry.startOf(geometry.rowWith(mark));
    const { folds } = state();
    const [from, to] = [fromShown(folds, start), fromShown(folds, lineAt(code.shown(), start).to)];
    const problems = code.problemsIn(from, to);
    return problems.length > 0 ? { from, to, problems, box: mark.getBoundingClientRect() } : null;
  };
  const wordOf = (position: number | undefined): Subject | null => {
    if (position === undefined) return null;
    const { from, to } = code.spots().find((spot) => spot.from <= position && position < spot.to) ?? {
      from: position,
      to: position + 1,
    };
    return { from, to, position, problems: code.problemsIn(from, from), box: boxAt(from) };
  };
  const hovered = ({ pointerType, buttons, target, clientX, clientY }: PointerEvent) => {
    if (pointerType === 'touch' || buttons > 0) return;
    const mark = (target as Element).closest('.gutter');
    hover.moved(() => (mark ? lineOf(mark) : wordOf(positionAt(clientX, clientY, false))));
  };

  const scrolled = () => {
    hover.hide();
    look();
  };

  // ---- Typing

  /** A sign that ends something, as the first of its line, goes as far in as what it ends */
  const closing = (char: string): CodeState | null => {
    const now = state();
    const { anchor, head } = mainOf(now);
    const line = lineAt(now.text, head);
    const before = now.text.slice(line.from, head);
    const isEnd = char === '>' ? /^\s+<\/[\w-]+$/.test(before) : /^[)\]}]$/.test(char) && /^\s+$/.test(before);
    if (!isEnd || now.ranges.length > 1 || anchor !== head) return null;
    const above = now.text.slice(0, line.from);
    const opener = structureOf(above, pieces(above, code.language())).open.at(-1);
    if (!opener) return null;
    const start = lineAt(now.text, opener.from).from;
    const indent = /^[ \t]*/.exec(now.text.slice(start))![0];
    const text = `${indent}${before.trimStart()}${char}`;
    return changed(now, [{ from: line.from, to: head, insert: text }], [cursor(line.from + text.length)]);
  };
  const write = (char: string): boolean => {
    const now = state();
    const isPage = code.language() === 'html';
    const special = typed(now, char) ?? closing(char) ?? (char === '>' && isPage ? closedTag(now) : null);
    return act(special ?? (now.ranges.length > 1 ? insert(now, char) : null), 'type');
  };
  const beforeInput = (event: InputEvent) => {
    if (event.isComposing) return;
    selected();
    const { inputType, data } = event;
    const now = state();
    const isMany = now.ranges.length > 1;
    const back = (step?: 'word-left') => act(deletedBack(step ? stepAll(now, step, true) : now, isMany), 'delete');
    const isDone =
      inputType === 'insertLineBreak' ||
      inputType === 'insertParagraph' ||
      (inputType === 'insertText' && data === '\n')
        ? act(newLine(now))
        : inputType === 'insertText' && data
          ? write(data)
          : inputType === 'deleteContentBackward'
            ? back()
            : inputType === 'deleteWordBackward' && isMany
              ? back('word-left')
              : inputType === 'deleteContentForward' && isMany
                ? act(deletedForward(now), 'delete')
                : inputType === 'deleteWordForward' && isMany
                  ? act(deletedForward(stepAll(now, 'word-right', true)), 'delete')
                  : inputType === 'historyUndo' || inputType === 'historyRedo'
                    ? (undo(inputType === 'historyUndo' ? -1 : 1), true)
                    : false;
    if (!isDone) return;
    event.preventDefault();
    suggestions.follow(inputType === 'insertText' && data ? data : '');
  };
  /** What the browser did to the field is found by comparing, so that every way to type is good */
  const input = (event: InputEvent) => {
    const now = state();
    const { value, selectionStart, selectionEnd } = field.el;
    const change = changeBetween(code.shown(), value, selectionEnd);
    const [from, to] = [fromShown(now.folds, change.from), fromShown(now.folds, change.to)];
    const next = changed(now, [{ from, to, insert: change.insert }]);
    const ends = [selectionStart, selectionEnd].map((shown) => fromShown(next.folds, shown));
    const kind = event.inputType.startsWith('delete') ? 'delete' : change.insert.length === 1 ? 'type' : '';
    act(withRanges(next, [{ anchor: ends[0]!, head: ends[1]! }]), kind);
    suggestions.follow(kind === 'type' ? change.insert : '');
  };
  /** Takes over what is selected in the field. The browser tells of it late: a key may come before that */
  const selected = () => {
    const { value, selectionStart, selectionEnd, selectionDirection } = field.el;
    if (document.activeElement !== field.el || value !== code.shown()) return;
    const now = state();
    const { from, to } = spanOf(mainOf(now));
    const [start, end] = [fromShown(now.folds, selectionStart), fromShown(now.folds, selectionEnd)];
    if (from === start && to === end) return;
    const isBack = selectionDirection === 'backward';
    edit(withRanges(now, [isBack ? { anchor: end, head: start } : { anchor: start, head: end }]));
    suggestions.close();
    hover.hide();
  };
  const undo = (by: -1 | 1) => {
    code.undo(by);
    reveal();
  };

  // ---- The clipboard: without a selection, it takes whole lines

  /** The lines that were copied without a selection */
  let copiedLine = '';
  const copy = (event: ClipboardEvent, cuts: boolean) => {
    selected();
    const now = state();
    const spans = now.ranges.map(spanOf).sort((a, b) => a.from - b.from);
    const isLine = spans.every(({ from, to }) => from === to);
    const taken = isLine ? spans.map(({ from }) => lineAt(now.text, from)) : spans;
    const text = taken.map(({ from, to }) => now.text.slice(from, to)).join('\n') + (isLine ? '\n' : '');
    copiedLine = isLine ? text : '';
    event.clipboardData?.setData('text/plain', text);
    event.preventDefault();
    if (cuts) act(isLine ? deletedLines(now) : insert(now, ''));
  };
  const paste = (event: ClipboardEvent) => {
    const text = event.clipboardData?.getData('text/plain').replace(/\r\n?/g, '\n');
    if (!text) return;
    event.preventDefault();
    selected();
    const now = state();
    const { anchor, head } = mainOf(now);
    const start = lineAt(now.text, head).from;
    const isLine = text === copiedLine && anchor === head && now.ranges.length === 1;
    act(isLine ? changed(now, [{ from: start, to: start, insert: text }]) : insert(now, text));
    suggestions.follow('');
  };

  // ---- Search

  const search = () => {
    const { from, to } = spanOf(mainOf(state()));
    const text = code.text().slice(from, to);
    if (text && !text.includes('\n')) code.query({ ...code.query(), text });
    code.isSearching(true);
    panel('search');
    asked(asked() + 1);
  };
  const closePanel = () => {
    code.isSearching(false);
    panel(null);
    field.el.focus({ preventScroll: true });
  };
  const findNext = (by: -1 | 1) => {
    if (!code.isSearching()) return search();
    const next = nextOf(code.found(), mainOf(state()), by);
    if (next) select([{ anchor: next.from, head: next.to }], true);
  };
  const replaceNext = () => {
    const now = code.found()[code.foundNow() - 1];
    if (now) edit(changed(state(), [replaced(code.text(), now, code.query())]));
    findNext(1);
  };
  const replaceAll = () => {
    const changes = code.found().map((place) => replaced(code.text(), place, code.query()));
    if (changes.length > 0) act(changed(state(), changes));
  };
  const findAll = () => {
    if (code.found().length === 0) return;
    select(code.found().map(({ from, to }) => ({ anchor: from, head: to })));
    field.el.focus({ preventScroll: true });
  };
  const goTo = (position: number) => {
    select([cursor(position)], true);
    field.el.focus({ preventScroll: true });
  };
  const nextProblem = () => {
    const { head } = mainOf(state());
    const spots = [...code.spots()].sort((a, b) => a.from - b.from);
    const next = spots.find(({ from }) => from > head) ?? spots[0];
    if (!next) return;
    goTo(next.from);
    hover.show({ ...next, problems: code.problemsIn(next.from, next.from), box: boxAt(next.from) });
  };

  // ---- Keys and pointer

  let leaving = -LEAVING;
  const escape = () => {
    leaving = performance.now();
    if (hover.tip()) hover.hide();
    else if (state().ranges.length > 1) select([mainOf(state())]);
    else if (panel()) closePanel();
  };
  const OWN: Record<string, () => void> = {
    'Mod-z': () => undo(-1),
    'Mod-y': () => undo(1),
    'Mod-Shift-z': () => undo(1),
    'Mod-f': search,
    'F3': () => findNext(1),
    'Shift-F3': () => findNext(-1),
    'Mod-g': () => findNext(1),
    'Mod-Shift-g': () => findNext(-1),
    'Mod-Alt-g': () => panel('line'),
    'F8': nextProblem,
    'F12': () => void define(mainOf(state()).head),
    'Mod- ': () => suggestions.open(),
    'Ctrl- ': () => suggestions.open(),
    'Mod-m': () => isTabFree(!isTabFree()),
    'Ctrl-m': () => isTabFree(!isTabFree()),
    'Escape': escape,
  };
  const pressed = (event: KeyboardEvent) => {
    // The right Alt key of many keyboards types signs, and is Ctrl and Alt to the page
    if (event.isComposing || event.getModifierState('AltGraph')) return;
    selected();
    const name = nameOf(event);
    if (!/(?:Escape|Tab|Shift|Control|Alt|Meta)$/.test(name)) leaving = -LEAVING;
    const forList = suggestions.keyOf(name);
    const isLeaving = name.endsWith('Tab') && (isTabFree() || performance.now() - leaving < LEAVING);
    const change = isLeaving ? undefined : editOf(name, state().ranges.length === 1);
    const own = forList ?? OWN[name];
    if (name !== 'Escape' && !/(?:Shift|Control|Alt|Meta)$/.test(name)) hover.hide();
    if (!own && !change) return;
    if (!forList) suggestions.close();
    if (own) own();
    else act(change!(state(), { structure: code.structure(), languageAt: code.languageAt }));
    event.preventDefault();
    event.stopPropagation();
  };

  /** Where a selection of a rectangle began */
  let corner: { x: number; y: number; ranges: readonly Range[] } | undefined;
  const pushed = (event: MouseEvent) => {
    hover.hide();
    suggestions.close();
    if (event.button !== 0) return;
    const { clientX: x, clientY: y } = event;
    if (event.altKey) corner = { x, y, ranges: state().ranges };
    else if (isMod(event)) void define(positionAt(x, y) ?? 0);
    else return;
    event.preventDefault();
    field.el.focus({ preventScroll: true });
  };
  const dragged = ({ clientX: x, clientY: y }: MouseEvent) => {
    if (!corner || Math.hypot(x - corner.x, y - corner.y) < 4) return;
    const [first, last] = [geometry.rowAt(corner.y), geometry.rowAt(y)];
    const ranges: Range[] = [];
    for (let row = first; ; row += Math.sign(last - first)) {
      const top = geometry.topOf(row);
      const [anchor, head] = [positionAt(corner.x, top + 4)!, positionAt(x, top + 4)!];
      ranges.push({ anchor, head });
      if (row === last) break;
    }
    // A line that does not reach into the rectangle has no part of it
    const reaching = ranges.filter(({ anchor, head }) => anchor !== head);
    edit(withRanges(state(), reaching.length > 0 ? reaching : ranges));
  };
  const released = ({ clientX: x, clientY: y }: MouseEvent) => {
    if (corner && Math.hypot(x - corner.x, y - corner.y) < 4)
      edit(withRanges(state(), [...corner.ranges, cursor(positionAt(x, y)!)]));
    corner = undefined;
  };
  /** A click on the sign of a fold opens it */
  const clicked = (event: MouseEvent) => {
    const shown = geometry.positionAt(event.clientX, event.clientY, false);
    const fold =
      shown === undefined ? undefined : state().folds.find(({ from }) => toShown(state().folds, from) === shown);
    if (fold) edit({ ...state(), folds: state().folds.filter((one) => one !== fold) });
  };
  const toggleFold = (event: MouseEvent) => {
    const row = geometry.rowWith(event.target as Element);
    const { folds, text } = state();
    const line = lineAt(text, fromShown(folds, geometry.startOf(row)));
    const open = folds.filter(({ from }) => from < line.from || from > line.to);
    edit(open.length < folds.length ? { ...state(), folds: open } : folded(state(), foldsAt(code.structure(), [line])));
    field.el.focus({ preventScroll: true });
  };

  return {
    template: html`
      <div
        class="frame"
        class:wrap=${props.wrap ?? false}
        style="--digits: ${digits()}"
        ${frame}
        @scroll.passive=${scrolled}
      >
        <div class="page" ${page} @pointermove=${hovered} @pointerleave=${hover.hold(false)}>
          <div class="widest" aria-hidden="true">${widest()}</div>
          <div
            class="rows"
            aria-hidden="true"
            style="--above: ${above().rows}; --lines: ${above().lines}; --below: ${below()}"
            ${list}
          >
            ${repeat(
              rows(),
              (row) => html`
                <div class:active=${row.active} style="--step: ${row.step}">
                  <span class="gutter ${row.problem}"
                    >${when(
                      row.fold !== '',
                      html`<button class=${row.fold} tabindex="-1" aria-label="Fold" @click=${toggleFold}></button>`,
                    )}</span
                  ><code>${repeat(row.parts, (part) => html`<span class=${part[1]}>${part[0]}</span>`)}</code>
                </div>
              `,
              { key: 'id' },
            )}
          </div>
          <div class="others" aria-hidden="true">
            ${repeat(
              others(),
              (box) => html`
                <i
                  class:cursor=${box.isCursor}
                  style="left: ${box.left}px; top: ${box.top}px; width: ${box.right - box.left}px; height: ${box.bottom - box.top}px"
                ></i>
              `,
            )}
          </div>
          <textarea
            ${field}
            aria-label="Code of ${props.file}"
            aria-description="Tab indents. To leave the editor, press Escape and then Tab."
            aria-autocomplete="list"
            aria-controls=${suggestions.items().length > 0 ? 'suggestions' : null}
            aria-activedescendant=${suggestions.items().length > 0 ? `suggestions-${suggestions.active()}` : null}
            autocapitalize="off"
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            @beforeinput=${beforeInput}
            @input=${input}
            @keydown=${pressed}
            @mousedown=${pushed}
            @click=${clicked}
            @copy=${(event) => copy(event, false)}
            @cut=${(event) => copy(event, true)}
            @paste=${paste}
            @blur=${suggestions.close()}
          ></textarea>
        </div>
      </div>
      ${when(
        panel() === 'search',
        html`
          <div>
            ${SearchPanel({
              query: code.query,
              count: code.found().length,
              now: code.foundNow(),
              asked: asked(),
              next: findNext,
              selectAll: findAll,
              replace: replaceNext,
              replaceAll,
              close: closePanel,
            })}
          </div>
        `,
      )}
      ${when(
        panel() === 'line',
        html`
          <div>
            ${LinePanel({ go: (line, column) => goTo(positionOf(code.text(), line, column)), close: closePanel })}
          </div>
        `,
      )}
      ${when(
        suggestions.items().length > 0,
        html`
          <div>
            ${SuggestionList({
              id: 'suggestions',
              items: suggestions.items(),
              active: suggestions.active,
              place: wordBox,
              accept: suggestions.accept,
            })}
          </div>
        `,
      )}
      ${when(hover.tip(), (tip) => html`<div>${CodeTip({ tip, held: hover.hold })}</div>`)}
    `,
    styles,
    onMount: () => {
      effect(code.follow);
      effect(code.check);
      effect(() => {
        const [text, { folds, ranges }] = [code.shown(), state()];
        const { anchor, head } = ranges.at(-1)!;
        const { el } = field;
        if (el.value !== text) el.value = text;
        const [start, end] = [Math.min(anchor, head), Math.max(anchor, head)].map((place) => toShown(folds, place));
        if (el.selectionStart !== start || el.selectionEnd !== end)
          el.setSelectionRange(start!, end!, head < anchor ? 'backward' : 'forward');
        // The field is as large as its text, and what holds it scrolls
        el.scrollTop = 0;
        el.scrollLeft = 0;
      });
      effect(() => {
        const { target } = props;
        if (!target) return;
        untrack(() => {
          // The place may be in a file that is only now open
          code.follow();
          goTo('position' in target ? target.position : positionOf(code.text(), target.line, target.column));
        });
      });
      const sizes = new ResizeObserver(look);
      sizes.observe(page.el);
      sizes.observe(frame.el);
      const listeners: [string, (event: never) => void][] = [
        ['selectionchange', selected],
        ['mousemove', dragged],
        ['mouseup', released],
      ];
      for (const [name, listener] of listeners) document.addEventListener(name, listener as EventListener);
      onCleanup(() => {
        sizes.disconnect();
        hover.hide();
        suggestions.close();
        for (const [name, listener] of listeners) document.removeEventListener(name, listener as EventListener);
      });
    },
  };
});

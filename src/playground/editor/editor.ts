/**
 * The code editor of the playground and the tutorial: CodeMirror, with the colours of the site's code windows. It is
 * loaded only on those pages. What it knows of a project's types it asks its caller.
 */
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  type Completion as Option,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete';
import {
  copyLineDown,
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  toggleTabFocusMode,
} from '@codemirror/commands';
import { cssLanguage } from '@codemirror/lang-css';
import { html, htmlLanguage } from '@codemirror/lang-html';
import { typescriptLanguage } from '@codemirror/lang-javascript';
import {
  HighlightStyle,
  LanguageSupport,
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import { lintGutter, lintKeymap, setDiagnostics, type Diagnostic } from '@codemirror/lint';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { Compartment, EditorState, type Extension } from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  hoverTooltip,
  keymap,
  lineNumbers,
  rectangularSelection,
} from '@codemirror/view';
import { parseMixed, type SyntaxNodeRef } from '@lezer/common';
import { tags } from '@lezer/highlight';
import type { CompileDiagnostic, Completion, Description, Place } from '../compiler/contract.js';

/** What the editor asks and tells whoever holds it */
export interface EditorHost {
  changed: (file: string, text: string) => void;
  complete: (file: string, text: string, position: number, trigger?: string) => Promise<Completion[]>;
  describe: (file: string, text: string, position: number) => Promise<Description | null>;
  define: (file: string, text: string, position: number) => Promise<Place | null>;
  /** Goes to a place that is maybe in another file */
  go: (place: Place) => void;
  label: (file: string) => string;
}

export interface Editor {
  /** Shows a file, with the cursor and the undo steps it had when it was last open */
  open: (file: string, text: string) => void;
  /** The text of a file has changed from outside: a reset, or the formatter */
  replace: (file: string, text: string) => void;
  forget: (file: string) => void;
  mark: (diagnostics: CompileDiagnostic[]) => void;
  /** Lines count from 1 */
  select: (line: number, column: number) => void;
  wrap: (on: boolean) => void;
  readOnly: (on: boolean) => void;
  focus: () => void;
  destroy: () => void;
}

// ---- Languages: HTML in html`…`, CSS in css`…`

const tagOf = (node: SyntaxNodeRef, text: (from: number, to: number) => string): string | undefined => {
  const parent = node.node.parent;
  const tag = parent?.name === 'TaggedTemplateExpression' ? parent.firstChild : null;
  return tag ? text(tag.from, tag.to) : undefined;
};
const thane = typescriptLanguage.configure({
  wrap: parseMixed((node, input) => {
    if (node.name !== 'TemplateString') return null;
    const tag = tagOf(node, (from, to) => input.read(from, to));
    const parser = tag === 'html' ? htmlLanguage.parser : tag === 'css' ? cssLanguage.parser : undefined;
    if (!parser) return null;
    // The text between the interpolations, without the quotes at its ends
    const parts: { from: number; to: number }[] = [];
    let from = node.from + 1;
    for (let child = node.node.firstChild; child; child = child.nextSibling) {
      if (child.name !== 'Interpolation') continue;
      if (child.from > from) parts.push({ from, to: child.from });
      from = child.to;
    }
    if (node.to - 1 > from) parts.push({ from, to: node.to - 1 });
    return parts.length > 0 ? { parser, overlay: parts } : null;
  }),
});
const languageOf = (file: string): Extension => {
  if (file.endsWith('.css')) return new LanguageSupport(cssLanguage);
  if (/\.(html|svg)$/.test(file)) return html();
  if (/\.(ts|js|json)$/.test(file)) return new LanguageSupport(thane);
  return [];
};

const colours = HighlightStyle.define([
  { tag: tags.comment, color: 'var(--code-comment)', fontStyle: 'italic' },
  { tag: [tags.string, tags.attributeValue, tags.special(tags.string)], color: 'var(--code-string)' },
  { tag: [tags.number, tags.bool, tags.null, tags.unit, tags.color], color: 'var(--code-number)' },
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword, tags.definitionKeyword], color: 'var(--code-keyword)' },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.function(tags.definition(tags.variableName)),
    ],
    color: 'var(--code-function)',
  },
  { tag: [tags.typeName, tags.className, tags.namespace], color: 'var(--code-type)' },
  { tag: [tags.tagName, tags.angleBracket], color: 'var(--code-tag)' },
  { tag: [tags.attributeName, tags.propertyName], color: 'var(--code-attribute)' },
  { tag: [tags.punctuation, tags.operator, tags.bracket], color: 'var(--code-punctuation)' },
  { tag: tags.invalid, color: 'var(--danger)' },
]);

const look = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'var(--bg)',
    color: 'var(--code-text)',
    fontSize: 'var(--editor-size, 14px)',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.6', scrollbarWidth: 'thin' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--brand-text)' },
  '.cm-line': { padding: '0 18px 0 8px' },
  '.cm-gutters': { backgroundColor: 'var(--bg)', color: 'var(--code-comment)', border: '0' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'color-mix(in srgb, var(--raised) 45%, transparent)' },
  '.cm-activeLineGutter': { color: 'var(--text)' },
  '.cm-cursor': { borderLeftColor: 'var(--brand-text)', borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'color-mix(in srgb, var(--brand-text) 30%, transparent) !important',
  },
  '.cm-selectionMatch': { backgroundColor: 'var(--brand-soft)' },
  '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
    backgroundColor: 'transparent',
    outline: '1px solid var(--border-strong)',
  },
  '.cm-foldPlaceholder': { backgroundColor: 'var(--raised)', border: '0', color: 'var(--text-muted)' },
  '.cm-tooltip': {
    maxWidth: 'min(620px, 90vw)',
    backgroundColor: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--border-strong)',
    borderRadius: '6px',
    boxShadow: 'var(--shadow)',
    overflow: 'hidden',
  },
  '.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--mono)', fontSize: '13px', maxHeight: '15em' },
  '.cm-tooltip-autocomplete > ul > li': { padding: '3px 10px !important' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--brand)', color: 'var(--on-brand)' },
  '.cm-type': { padding: '8px 12px', fontFamily: 'var(--mono)', fontSize: '13px', whiteSpace: 'pre-wrap' },
  '.cm-diagnostic': { padding: '8px 12px', borderLeftWidth: '3px', fontFamily: 'var(--font)', fontSize: '14px' },
  '.cm-diagnostic-error': { borderLeftColor: 'var(--danger)' },
  '.cm-diagnostic-warning': { borderLeftColor: 'var(--warning)' },
  '.cm-diagnostic a': { color: 'var(--brand-text)' },
  '.cm-diagnostic .fix': { marginTop: '6px', color: 'var(--text-muted)' },
  '.cm-lintRange-error': {
    backgroundImage: 'none',
    textDecoration: 'underline wavy var(--danger)',
    textUnderlineOffset: '3px',
  },
  '.cm-lintRange-warning': {
    backgroundImage: 'none',
    textDecoration: 'underline wavy var(--warning)',
    textUnderlineOffset: '3px',
  },
  '.cm-panels': { backgroundColor: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--border)' },
  '.cm-textfield': { backgroundColor: 'var(--bg)', border: '1px solid var(--border-strong)', color: 'var(--text)' },
  '.cm-button': { backgroundImage: 'none', backgroundColor: 'var(--raised)', border: '0', color: 'var(--text)' },
});

// ---- Completions

/** TypeScript's kinds, as the numbers of the language server protocol, by the names CodeMirror has icons for */
const KINDS: Record<number, string> = {
  2: 'method',
  3: 'function',
  5: 'property',
  6: 'variable',
  7: 'class',
  8: 'interface',
  9: 'namespace',
  10: 'property',
  13: 'enum',
  14: 'keyword',
  20: 'enum',
  21: 'constant',
  25: 'type',
};

const completions =
  (file: () => string, host: EditorHost) =>
  async (context: CompletionContext): Promise<CompletionResult | null> => {
    if (!file().endsWith('.ts')) return null;
    const word = context.matchBefore(/[\w$]+/);
    const before = context.state.sliceDoc(Math.max(0, context.pos - 1), context.pos);
    if (!word && before !== '.' && !context.explicit) return null;
    const found = await host.complete(
      file(),
      context.state.doc.toString(),
      context.pos,
      before === '.' ? '.' : undefined,
    );
    if (context.aborted || found.length === 0) return null;
    const options = found.map((one, index): Option => ({
      label: one.name,
      type: KINDS[one.kind ?? 0] ?? 'variable',
      ...(one.detail ? { detail: one.detail } : {}),
      ...(one.insert && one.insert !== one.name ? { apply: one.insert } : {}),
      // TypeScript's own order, as far as the letters typed leave it open
      boost: Math.max(-99, 50 - index / 4),
    }));
    return { from: word?.from ?? context.pos, options, validFor: /^[\w$]*$/ };
  };

// ---- The editor

export const createEditor = (parent: HTMLElement, host: EditorHost): Editor => {
  let current = '';
  const states = new Map<string, EditorState>();
  const wrapping = new Compartment();
  const locking = new Compartment();
  let wrapped = false;
  let locked = false;
  let problems: CompileDiagnostic[] = [];
  /** The text is set from outside: that is no edit of the visitor's */
  let setting = false;

  const jump = (view: EditorView): boolean => {
    const position = view.state.selection.main.head;
    void host.define(current, view.state.doc.toString(), position).then((place) => place && host.go(place));
    return true;
  };

  const extensions = (file: string): Extension[] => [
    lineNumbers(),
    foldGutter(),
    lintGutter(),
    highlightSpecialChars(),
    history(),
    drawSelection(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    rectangularSelection(),
    highlightActiveLine(),
    highlightActiveLineGutter(),
    highlightSelectionMatches(),
    autocompletion({ override: [completions(() => current, host)], activateOnTypingDelay: 80 }),
    syntaxHighlighting(colours),
    languageOf(file),
    look,
    wrapping.of(wrapped ? EditorView.lineWrapping : []),
    locking.of(EditorState.readOnly.of(locked)),
    EditorState.tabSize.of(2),
    EditorView.contentAttributes.of({
      'tabindex': '0',
      'aria-label': host.label(file),
      'aria-description': 'Tab indents. To leave the editor, press Escape and then Tab.',
    }),
    hoverTooltip(async (view, position) => {
      if (!current.endsWith('.ts')) return null;
      const described = await host.describe(current, view.state.doc.toString(), position);
      if (!described) return null;
      return {
        pos: described.from,
        end: described.to,
        above: true,
        create: () => {
          const dom = document.createElement('div');
          dom.className = 'cm-type';
          dom.textContent = described.text;
          return { dom };
        },
      };
    }),
    EditorView.domEventHandlers({
      mousedown: (event, view) => {
        if (!(event.ctrlKey || event.metaKey) || event.button !== 0) return false;
        const position = view.posAtCoords({ x: event.clientX, y: event.clientY });
        if (position === null) return false;
        void host.define(current, view.state.doc.toString(), position).then((place) => place && host.go(place));
        return true;
      },
    }),
    EditorView.updateListener.of((update) => {
      if (update.docChanged && !setting) host.changed(current, update.state.doc.toString());
    }),
    // The keys of VS Code, where CodeMirror has others
    keymap.of([
      { key: 'F12', run: jump },
      { key: 'Shift-Alt-ArrowDown', run: copyLineDown },
      { key: 'Ctrl-m', run: toggleTabFocusMode },
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...searchKeymap,
      ...historyKeymap,
      ...foldKeymap,
      ...completionKeymap,
      ...lintKeymap,
      indentWithTab,
    ]),
  ];

  const view = new EditorView({ parent });

  const showProblems = (): void => {
    const { doc } = view.state;
    const own = problems.filter((one) => one.file === current);
    const shown = own.map((one): Diagnostic => {
      const line = doc.line(Math.min(Math.max(one.line ?? 1, 1), doc.lines));
      const from = Math.min(line.from + Math.max(0, (one.column ?? 1) - 1), line.to);
      const word = /^[\w$]+/.exec(doc.sliceString(from, line.to));
      return {
        from,
        to: Math.max(from, word ? from + word[0].length : line.to),
        severity: one.severity,
        message: one.message,
        renderMessage: () => {
          const dom = document.createElement('div');
          dom.append(one.message);
          if (one.fix) {
            const fix = document.createElement('p');
            fix.className = 'fix';
            fix.textContent = `Fix: ${one.fix}`;
            dom.append(fix);
          }
          if (one.code.startsWith('THANE')) {
            const link = document.createElement('a');
            link.href = `/errors/${one.code.toLowerCase()}`;
            link.target = '_blank';
            link.textContent = one.code;
            dom.append(link);
          } else dom.append(` (${one.code})`);
          return dom;
        },
      };
    });
    view.dispatch(setDiagnostics(view.state, shown));
  };

  const setText = (text: string): void => {
    setting = true;
    const selection = Math.min(view.state.selection.main.head, text.length);
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text }, selection: { anchor: selection } });
    setting = false;
  };

  return {
    open: (file, text) => {
      if (current) states.set(current, view.state);
      current = file;
      const known = states.get(file);
      view.setState(
        known && known.doc.toString() === text
          ? known
          : EditorState.create({ doc: text, extensions: extensions(file) }),
      );
      view.dispatch({
        effects: [
          wrapping.reconfigure(wrapped ? EditorView.lineWrapping : []),
          locking.reconfigure(EditorState.readOnly.of(locked)),
        ],
      });
      showProblems();
    },
    replace: (file, text) => {
      if (file !== current) states.delete(file);
      else if (view.state.doc.toString() !== text) setText(text);
    },
    forget: (file) => {
      states.delete(file);
      if (file === current) current = '';
    },
    mark: (diagnostics) => {
      problems = diagnostics;
      showProblems();
    },
    select: (line, column) => {
      const at = view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines));
      const position = Math.min(at.from + Math.max(0, column - 1), at.to);
      view.dispatch({ selection: { anchor: position }, effects: EditorView.scrollIntoView(position, { y: 'center' }) });
      view.focus();
    },
    wrap: (on) => {
      wrapped = on;
      view.dispatch({ effects: wrapping.reconfigure(on ? EditorView.lineWrapping : []) });
    },
    readOnly: (on) => {
      locked = on;
      view.dispatch({ effects: locking.reconfigure(EditorState.readOnly.of(on)) });
    },
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
};

/**
 * Colours code, in the pages as they are built and in the editor as someone types: TypeScript with HTML in html`…` and
 * CSS in css`…`, HTML, CSS, JSON, shell and YAML.
 *
 * It reads a text from its start to its end and says of each piece what it is. It never fails: a text that is no code
 * yet comes out with fewer colours. Together the pieces are the text, character for character.
 */

/** What a piece is, which is also its class in `src/styles/4-code.css` */
export type Kind =
  /** Plain text, and a name that is nothing more */
  | ''
  /** A comment */
  | 'c'
  /** A string, and a pattern */
  | 's'
  /** A number, and `true` or `null` */
  | 'n'
  /** A keyword */
  | 'k'
  /** A function's name */
  | 'f'
  /** A type's name */
  | 't'
  /** A tag */
  | 'g'
  /** An attribute's name, and a property's */
  | 'a'
  /** Punctuation */
  | 'p';
export type Piece = [text: string, kind: Kind];
interface Emit {
  (text: string, kind: Kind): void;
  /** Told of each part that is in another language than what is around it */
  part?: (language: string, from: number, to: number) => void;
}

const words = (text: string): Set<string> => new Set(text.split(' '));
/** Words that are names too: `type` is a keyword in `type Tea = …`, and a name in `tea.type` and `{ type: 1 }` */
const SOFT = words(
  'abstract accessor as asserts async declare from get infer is keyof namespace of override private protected public readonly satisfies set static type using',
);
const KEYWORDS = new Set([
  ...SOFT,
  ...words(
    'await break case catch class const continue debugger default delete do else enum export extends finally for function if implements import in instanceof interface let new return super switch this throw try typeof var void while with yield',
  ),
]);
const LITERALS = words('true false null undefined NaN Infinity');
const PRIMITIVES = words('any bigint boolean never null number object string symbol undefined unknown void');
/** After these stands a type */
const BEFORE_TYPE = words('as extends implements infer interface is keyof satisfies type');

const NAME = /[\p{L}_$][\p{L}\p{N}_$]*/uy;
const NUMBER = /(?:0[xob][\da-f_]+|\d[\d_]*(?:\.[\d_]+)?(?:e[+-]?\d+)?)n?/iy;
const STRING = /'(?:[^'\\\n]|\\.)*'?|"(?:[^"\\\n]|\\.)*"?/y;
const COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y;
const PATTERN = /\/(?![*/])(?:[^\\/[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;
const SIGN = /=>|\.{3}|\?\.|\?\?=?|&&=?|\|\|=?|[=!]==?|<=|\*\*|\+\+|--|[-+*/%]=|./suy;
const SPACE = /\s+/y;

/** What `pattern`, which is sticky, finds at a place */
const at = (pattern: RegExp, text: string, from: number): string | undefined => {
  pattern.lastIndex = from;
  return pattern.exec(text)?.[0];
};

/** Where the `>` ends that closes the `<` at a place, as in `defineComponent<{ size: () => number }>(`, or -1 */
const endOfTypes = (code: string, from: number): number => {
  let depth = 0;
  for (let i = from; i < code.length && i < from + 600; i++) {
    const char = code[i]!;
    if (/[<({[]/.test(char)) depth++;
    else if (/[)}\]]/.test(char) || (char === '>' && code[i - 1] !== '=')) depth--;
    if (depth === 0) return char === '>' ? i + 1 : -1;
    // `a < b` in a condition: what follows is no list of types
    if (depth === 1 && /[;&=]/.test(char) && code[i + 1] !== '>') return -1;
  }
  return -1;
};

/** Whether the name that ends at a place is called, or is a tag: `f(`, `f<T>(`, f`…` */
const isCalled = (code: string, end: number): boolean => {
  const next = code.startsWith('?.', end) ? end + 2 : end;
  const after = code[next] === '<' ? endOfTypes(code, next) : next;
  return after !== -1 && (code[after] === '(' || code[after] === '`');
};

/** Whether the name before `rest` holds a function: `= () =>`, `: async (event: Event) =>`, `= function` */
const HOLDS_FUNCTION =
  /^\s*(?::[^=;{]+)?=\s*(?:async\s*)?(?:<[^>]*>\s*)?(?:\([^()]*(?:\([^()]*\)[^()]*)*\)(?:\s*:[^=]+)?|[\w$]+)\s*=>|^\s*=\s*(?:async\s+)?function\b/;
const KEY_HOLDS_FUNCTION = /^\??:\s*(?:async\s*)?(?:\([^()]*(?:\([^()]*\)[^()]*)*\)(?:\s*:[^=,]+)?|[\w$]+)\s*=>/;

interface Bracket {
  open: string;
  /** Braces of an object, or of its type, and not of a block */
  object: boolean;
  /** The names of an import: `as` gives one another name there, and no type */
  names: boolean;
  /** Whether a type stands around it */
  type: boolean;
}

/**
 * TypeScript from `from` on. With `inside` it stops at the `}` that ends an interpolation. It gives where it stopped.
 */
const script = (code: string, from: number, emit: Emit, inside = false, jsx = false): number => {
  let i = from;
  /** What was before, without white space: it tells a pattern from a division, and a type from a value */
  let before = '';
  let beforeKind: Kind = '';
  /** In a type: after the colon of a declaration, after `as`, in angle brackets */
  let type = false;
  /** After `type Tea` and `interface Tea`: what they are given is a type too */
  let declares = false;
  const brackets: Bracket[] = [];
  const top = (): Bracket | undefined => brackets.at(-1);
  const follow = (text: string, kind: Kind): void => {
    before = text;
    beforeKind = kind;
  };
  const put = (text: string, kind: Kind): void => {
    emit(text, kind);
    follow(text, kind);
    i += text.length;
  };
  /** A value ended just before: a `/` divides it, and a `<` compares it */
  const afterValue = (): boolean =>
    /[\w$)\]}'"`]$/.test(before) && (beforeKind !== 'k' || /^(?:this|super)$/.test(before));

  const name = (text: string): void => {
    const end = i + text.length;
    const rest = code.slice(end, end + 200);
    const member = before === '.' || before === '?.';
    const isKey = !member && /^\s*\??:/.test(rest) && top()?.object && /^(?:[{,;]|readonly|)$/.test(before);
    if (isKey) return put(text, KEY_HOLDS_FUNCTION.test(rest) ? 'f' : 'a');
    const isName =
      SOFT.has(text) && /^\s*(?:[(=,;:.)?\]}<]|$)/.test(rest) && !(text === 'async' && /^\s*[(<]/.test(rest));
    if (!member && KEYWORDS.has(text) && !isName) {
      if (type && text === 'void') return put(text, 't');
      const was = before;
      put(text, 'k');
      if (BEFORE_TYPE.has(text)) type = !/^\s*const\b/.test(rest) && !(text === 'as' && (top()?.names || was === '*'));
      if (text === 'type' || text === 'interface') declares = true;
      return undefined;
    }
    if (type && !member)
      return put(text, /^\s*\??:/.test(rest) && !PRIMITIVES.has(text) && top()?.open === '(' ? '' : 't');
    if (!member && LITERALS.has(text)) return put(text, 'n');
    if (/^(?:new|class|enum|instanceof)$/.test(before) && beforeKind === 'k') return put(text, 't');
    if (isCalled(code, end) || HOLDS_FUNCTION.test(rest)) return put(text, 'f');
    return put(text, member ? 'a' : '');
  };

  const sign = (text: string): void => {
    if (/^[([{]$/.test(text)) {
      const block = /^(?:\)|=>|else|try|finally|do|)$/.test(before) || (beforeKind === 't' && !declares);
      brackets.push({
        open: text,
        object: text === '{' && (type ? !block || declares : !block || before === '=>('),
        names: beforeKind === 'k' && /^(?:import|export|type)$/.test(before),
        type,
      });
      if (text !== '[' && !(text === '{' && type && !block)) type = false;
    } else if (/^[)\]}]$/.test(text)) {
      type = brackets.pop()?.type ?? false;
      // `{ … }` ends a declared type, unless `&` or `[]` follows
      if (
        text === '}' &&
        type &&
        !/^\s*[[&|]/.test(code.slice(i + 1, i + 40)) &&
        !brackets.some(({ open }) => open === '<')
      )
        type = declares = false;
    } else if (text === '<' && (type || !afterValue() || beforeKind === 'f' || beforeKind === 't')) {
      brackets.push({ open: '<', object: false, names: false, type });
      type = true;
    } else if (text === '>' && top()?.open === '<') {
      type = brackets.pop()!.type;
    } else if (text === ':') {
      // After a name in brackets, after the parameters, and in a declaration it is a type's. In `a ? b : c` it is not
      const line = code.slice(Math.max(0, i - 120), i);
      const chooses = before !== '?' && /\?(?![.:?])[^:\n]*$/.test(line.slice(line.lastIndexOf('\n') + 1));
      type = !chooses && !(top()?.object && !top()?.type) && before !== 'default' && !/\bcase\s+\S+$/.test(line);
    } else if (/^(?:[,;]|=>)$/.test(text)) {
      if (top()?.open !== '<' && !(text === '=>' && type && (top()?.type || declares)))
        type = text === ',' && !!top()?.type && top()?.open !== '{';
      if (text === ';') declares = false;
    } else if (text === '=') {
      type = declares;
    }
    put(text, 'p');
  };

  while (i < code.length) {
    const char = code[i]!;
    // Most of a code is names, and nothing else begins as one does
    const found = at(NAME, code, i);
    if (found) {
      name(found);
      continue;
    }
    const space = at(SPACE, code, i);
    if (space) {
      // A type goes on in the next line only with what joins it
      const joins = /^(?:[|&,(<{=:[]|=>)$/.test(before) || /[|&?:=]/.test(code[i + space.length] ?? '');
      if (space.includes('\n') && !joins && !brackets.some(({ open }) => open === '<')) type = declares = false;
      emit(space, '');
      i += space.length;
      continue;
    }
    if (inside && char === '}' && !brackets.some(({ open }) => open === '{')) return i;
    const comment = char === '/' ? at(COMMENT, code, i) : undefined;
    if (comment) {
      emit(comment, 'c');
      i += comment.length;
      continue;
    }
    const string = char === "'" || char === '"' ? at(STRING, code, i) : undefined;
    if (string) {
      const isKey = top()?.object && /^[{,;]$/.test(before) && /^\??:/.test(code.slice(i + string.length).trimStart());
      put(string, isKey ? 'a' : 's');
      continue;
    }
    if (char === '`') {
      const tag = (beforeKind as Kind) === 'f' ? before : '';
      put('`', 's');
      i = template(code, i, emit, tag, jsx);
      continue;
    }
    if (
      jsx &&
      char === '<' &&
      !afterValue() &&
      /^<[A-Za-z>]/.test(code.slice(i, i + 2)) &&
      endOfTypes(code, i) === -1
    ) {
      i = markup(code, i, emit, { jsx: true, once: true });
      follow(')', 'p');
      continue;
    }
    const pattern = char === '/' && !afterValue() ? at(PATTERN, code, i) : undefined;
    if (pattern) {
      put(pattern, 's');
      continue;
    }
    const number = char >= '0' && char <= '9' ? at(NUMBER, code, i) : undefined;
    if (number) put(number, 'n');
    else sign(at(SIGN, code, i)!);
  }
  return i;
};

/** How a language is read that stands in a template string: `${…}` is code, and a backtick ends it */
interface Embedded {
  /** Reads to where `end` says so, as `kind`, with the code of each `${…}` */
  read: (from: number, end: (index: number) => boolean, kind: Kind) => number;
  stop: (index: number) => boolean;
}

/** The inside of a template string, from after its first quote. It gives where the code goes on */
const template = (code: string, from: number, emit: Emit, tag: string, jsx: boolean): number => {
  const read: Embedded['read'] = (start, end, kind) => {
    let i = start;
    let held = start;
    const flush = (): void => {
      if (i > held) emit(code.slice(held, i), kind);
    };
    while (i < code.length && !end(i)) {
      if (code[i] === '\\') {
        i = Math.min(i + 2, code.length);
      } else if (code.startsWith('${', i)) {
        flush();
        emit('${', 'p');
        const start = i + 2;
        i = script(code, start, emit, true, jsx);
        emit.part?.('ts', start, i);
        if (code[i] === '}') {
          emit('}', 'p');
          i++;
        }
        held = i;
      } else i++;
    }
    flush();
    return i;
  };
  const embedded: Embedded = { read, stop: (index) => code[index] === '`' };
  const reader = tag === 'html' ? markup : tag === 'css' ? styles : undefined;
  const end = reader ? reader(code, from, emit, embedded) : read(from, embedded.stop, 's');
  if (reader) emit.part?.(tag, from, end);
  if (code[end] !== '`') return end;
  emit('`', 's');
  return end + 1;
};

interface MarkupOptions extends Partial<Embedded> {
  jsx?: boolean;
  /** One element, as JSX has it, and no text after it */
  once?: boolean;
}
const MARKUP_COMMENT = /<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>/iy;
const TAG = /<\/?[A-Za-z][\w.:-]*|<\/?(?=>)/y;
const TAG_END = /\/?>/y;
const ATTRIBUTE = /[^\s=>"'/`${}]+/y;
const TEXT = /[^<\\`${&]+/y;
const ENTITY = /&[#\w]+;/y;

/** HTML, and what is written like it: a template, JSX, a component of Vue or Svelte */
const markup = (code: string, from: number, emit: Emit, options: MarkupOptions = {}): number => {
  const { read, stop = () => false, jsx = false, once = false } = options;
  let i = from;
  let open = 0;
  /** Code in the markup: `${…}` in a template, `{…}` elsewhere */
  const hole = (): boolean => {
    if (read) {
      if (!code.startsWith('${', i)) return false;
      const start = i;
      i = read(i, (index) => index > start, '');
      return true;
    }
    if (code[i] !== '{' || (!jsx && code[i + 1] === '{')) return false;
    emit('{', 'p');
    i = script(code, i + 1, emit, true, jsx);
    if (code[i] === '}') {
      emit('}', 'p');
      i++;
    }
    return true;
  };
  const put = (text: string, kind: Kind): void => {
    emit(text, kind);
    i += text.length;
  };
  const value = (quote: string): void => {
    put(quote, 's');
    if (read) i = read(i, (index) => code[index] === quote || stop(index), 's');
    else put(at(quote === '"' ? /[^"]*/y : /[^']*/y, code, i)!, 's');
    if (code[i] === quote) put(quote, 's');
  };

  while (i < code.length && !stop(i)) {
    const comment = at(MARKUP_COMMENT, code, i);
    if (comment) {
      put(comment, comment.startsWith('<!--') ? 'c' : 'g');
      continue;
    }
    const tag = at(TAG, code, i);
    if (!tag) {
      if (hole()) continue;
      const text = at(TEXT, code, i);
      const entity = text ? undefined : at(ENTITY, code, i);
      put(text ?? entity ?? code[i]!, entity ? 'n' : '');
      continue;
    }
    put(tag, 'g');
    let end: string | undefined;
    while (i < code.length && !stop(i) && !end) {
      if (hole()) continue;
      end = at(TAG_END, code, i);
      const space = at(SPACE, code, i);
      const attribute = at(ATTRIBUTE, code, i);
      if (end) put(end, 'g');
      else if (space) put(space, '');
      else if (code[i] === '"' || code[i] === "'") value(code[i]!);
      else if (attribute) put(attribute, 'a');
      else put(code[i]!, 'p');
    }
    open += tag.startsWith('</') ? -1 : end === '/>' ? 0 : 1;
    const raw = read ? undefined : /^<(script|style)$/i.exec(tag)?.[1];
    if (raw) {
      const closing = code.indexOf(`</${raw}`, i);
      const inner = code.slice(i, closing === -1 ? undefined : closing);
      emit.part?.(raw === 'style' ? 'css' : 'ts', i, i + inner.length);
      if (raw === 'style') styles(inner, 0, emit);
      else script(inner, 0, emit);
      i += inner.length;
    }
    if (once && open <= 0) return i;
  }
  return i;
};

const STYLES: [pattern: RegExp, kind: Kind, inValue?: Kind][] = [
  [SPACE, ''],
  [/\/\*[\s\S]*?(?:\*\/|$)/y, 'c'],
  [/"[^"\n]*"?|'[^'\n]*'?/y, 's'],
  [/@[\w-]+|!important/y, 'k'],
  [/#[\da-f]{3,8}\b/iy, 'a', 'n'],
  [/--[\w-]+/y, 'a', ''],
  [/[-+]?(?:\d+\.?\d*|\.\d+)(?:%|[a-z]+)?/iy, 'n'],
  [/[\w-]+(?=\()/y, 'f'],
];
const PROPERTY = /[a-z-]+(?=\s*:\s*[^;{}]*[;}\n])/y;

const styles = (code: string, from: number, emit: Emit, options: Partial<Embedded> = {}): number => {
  const { read, stop = () => false } = options;
  let i = from;
  /** In a value: from a property's colon to its semicolon */
  let value = false;
  const put = (text: string, kind: Kind): void => {
    emit(text, kind);
    i += text.length;
  };
  while (i < code.length && !stop(i)) {
    if (read && code.startsWith('${', i)) {
      const start = i;
      i = read(i, (index) => index > start, '');
      continue;
    }
    const known = STYLES.find(([pattern]) => at(pattern, code, i));
    if (known) {
      const [pattern, kind, inValue = kind] = known;
      put(at(pattern, code, i)!, value ? inValue : kind);
      continue;
    }
    const property = value ? undefined : at(PROPERTY, code, i);
    if (property && !/^[^;{}]*\{/.test(code.slice(i, i + 400))) {
      put(property, 'a');
      value = true;
      continue;
    }
    const name = at(value ? /[\w-]+/y : /::?[\w-]+|[.#&]?[\w-]+/y, code, i);
    if (name) {
      put(name, value ? 'n' : /^[.#:&]/.test(name) ? 'a' : 'g');
      continue;
    }
    if (/[;{}]/.test(code[i]!)) value = false;
    put(code[i]!, 'p');
  }
  return i;
};

/** A language where the first pattern that fits a place says what is there */
const byPatterns =
  (...patterns: [pattern: RegExp, kind: Kind][]) =>
  (code: string, emit: Emit): void => {
    for (let i = 0; i < code.length;) {
      const fits = patterns.find(([pattern]) => at(pattern, code, i));
      const text = fits ? at(fits[0], code, i)! : code[i]!;
      emit(text, fits?.[1] ?? '');
      i += text.length;
    }
  };

const LANGUAGES: Record<string, (code: string, emit: Emit) => void> = {
  ts: (code, emit) => void script(code, 0, emit),
  tsx: (code, emit) => void script(code, 0, emit, false, true),
  html: (code, emit) => void markup(code, 0, emit),
  css: (code, emit) => void styles(code, 0, emit),
  json: byPatterns(
    [COMMENT, 'c'],
    [/"(?:[^"\\]|\\.)*"(?=\s*:)/y, 'a'],
    [/"(?:[^"\\]|\\.)*"/y, 's'],
    [/-?\d[\d.eE+-]*|\b(?:true|false|null)\b/y, 'n'],
    [/[{}[\]:,]/y, 'p'],
  ),
  sh: byPatterns(
    [/(?<![^\s])#[^\n]*/y, 'c'],
    [/"(?:[^"\\]|\\.)*"|'[^']*'/y, 's'],
    [/(?<=^|\n|&& |\| )[\w./-]+/y, 'f'],
    [/&&|\|\|?|>|\\\n/y, 'p'],
    [/[^\s"'|&>]+/y, 's'],
  ),
  yaml: byPatterns(
    [/#[^\n]*/y, 'c'],
    [/[\w./-]+(?=:(?:\s|$))/y, 'g'],
    [/"[^"\n]*"|'[^'\n]*'/y, 's'],
    [/[-:[\]{},|>](?=\s|$|[\w'"])/y, 'p'],
    [/(?<=: |- |\[|, )-?\d[\d.]*(?=\s|$|[\],])|\b(?:true|false)\b/y, 'n'],
    [/[^\s#:[\]{},]+/y, 's'],
  ),
};

/** The pieces of a text, as the language called `language` has them: one piece for a language that is not known */
export const pieces = (code: string, language: string): Piece[] => {
  const result: Piece[] = [];
  const read = LANGUAGES[language];
  if (!read) return code ? [[code, '']] : [];
  read(code, (text, kind) => {
    const last = result.at(-1);
    // White space goes with what is before it, which saves a piece
    if (last && (last[1] === kind || !text.trim())) last[0] += text;
    else if (text) result.push([text, kind]);
  });
  return result;
};

/** The language at a place: CSS in css`…`, HTML in html`…`, and TypeScript again in the ${…} of either */
export const languageAt = (code: string, language: string, position: number): string => {
  let found = { language, size: Infinity };
  const read: Emit = Object.assign(() => undefined, {
    part: (name: string, from: number, to: number) => {
      if (from <= position && position <= to && to - from < found.size) found = { language: name, size: to - from };
    },
  });
  LANGUAGES[language]?.(code, read);
  return found.language;
};

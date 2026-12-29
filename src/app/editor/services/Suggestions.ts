/** The words that the editor offers while one is typed */
import { computed, signal, untrack } from 'thane';
import type { Completion, Completions } from '../../../playground/compiler/contract.js';

export interface Suggestion extends Completion {
  /** The word in pieces, with those that were typed */
  letters: { text: string; hit: boolean }[];
}

const PAUSE = 80;
/** No more are shown: another letter finds what is missing */
const MOST = 100;

/** How well a word has the letters that were typed, from 0 for the best, and where they are in it */
const fits = (name: string, typed: string): { rank: number; hits: number[] } | undefined => {
  const from = (start: number) => Array.from(typed, (_, index) => start + index);
  if (name.startsWith(typed)) return { rank: 0, hits: from(0) };
  const [low, wanted] = [name.toLowerCase(), typed.toLowerCase()];
  if (low.startsWith(wanted)) return { rank: 1, hits: from(0) };
  const part = name.indexOf(typed[0]!.toUpperCase(), 1);
  if (part > 0 && low.startsWith(wanted, part)) return { rank: 2, hits: from(part) };
  const inside = low.indexOf(wanted);
  if (inside !== -1) return { rank: 3, hits: from(inside) };
  const hits: number[] = [];
  let at = -1;
  for (const letter of wanted) {
    at = low.indexOf(letter, at + 1);
    if (at === -1) return undefined;
    hits.push(at);
  }
  return hits[0] === 0 ? { rank: 4, hits } : undefined;
};
const lettersOf = (name: string, hits: readonly number[]): Suggestion['letters'] => {
  const letters: Suggestion['letters'] = [];
  for (let index = 0; index < name.length; index++) {
    const hit = hits.includes(index);
    if (letters.at(-1)?.hit === hit) letters.at(-1)!.text += name[index]!;
    else letters.push({ text: name[index]!, hit });
  }
  return letters;
};
export const suggestionsFor = (items: readonly Completion[], typed: string): Suggestion[] =>
  items
    .flatMap((item, order) => {
      const found = fits(item.name, typed);
      return found ? [{ item, order, ...found }] : [];
    })
    .sort((a, b) => a.rank - b.rank || Number(b.item.near) - Number(a.item.near) || a.order - b.order)
    .slice(0, MOST)
    .map(({ item, hits }) => ({ ...item, letters: lettersOf(item.name, hits) }));

/** `ask` answers for the cursor as it is, and `typed` is the text from a place to it, or null when it is not after it */
export const createSuggestions = (
  ask: () => Promise<Completions | null>,
  typed: (from: number) => string | null,
  put: (from: number, name: string) => void,
) => {
  /** A list that was asked for. `onlyTexts` for a sign that is worth one only in a text, as the quote of a path */
  const asked = signal<{ onlyTexts: boolean } | null>(null);
  const loaded = computed(async () => {
    const question = asked();
    if (!question) return null;
    const found = await untrack(ask).catch(() => null);
    const isWorth = found && !(question.onlyTexts && found.items[0]?.kind !== 'text');
    return isWorth ? { ...found, question, time: performance.now() } : null;
  });
  const answer = computed(() => {
    const now = loaded();
    return now && now.question === asked() ? now : null;
  });
  const active = signal(0);
  const word = computed(() => {
    const now = answer();
    return now && typed(now.from);
  });
  const items = computed(() => {
    const [now, letters] = [answer(), word()];
    return now && letters !== null && /^[\w$]*$/.test(letters) ? suggestionsFor(now.items, letters) : [];
  });
  let timer: ReturnType<typeof setTimeout> | undefined;

  const close = (): void => {
    clearTimeout(timer);
    asked(null);
  };
  const open = (onlyTexts = false): void => {
    clearTimeout(timer);
    active(0);
    asked({ onlyTexts });
  };
  const accept = (index = active()): void => {
    const [now, item] = [answer(), items()[index]];
    close();
    if (now && item) put(now.from, item.name);
  };
  return {
    items,
    active,
    from: () => answer()?.from ?? 0,
    open,
    close,
    /** Tells what was typed, and an empty text for any other change */
    follow: (char: string): void => {
      active(0);
      if (answer() && items().length > 0) return;
      close();
      if (/^[\w$.]$/.test(char)) timer = setTimeout(() => open(), PAUSE);
      else if (/^['"/]$/.test(char)) timer = setTimeout(() => open(true), PAUSE);
    },
    accept,
    /** What a key does while the list shows, and undefined when it does nothing there */
    keyOf: (name: string): (() => void) | undefined => {
      const { length } = items();
      if (length === 0) return undefined;
      const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 }[name];
      if (step === 1 || step === -1) return () => active((active() + step + length) % length);
      if (step) return () => active(Math.max(0, Math.min(length - 1, active() + step)));
      if (name === 'Escape') return close;
      // A list that has only just come was not what the key was for
      return (name === 'Enter' || name === 'Tab') && performance.now() - answer()!.time > 75
        ? () => accept()
        : undefined;
    },
  };
};

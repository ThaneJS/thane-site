/** What is said of the code where the pointer rests: its problems, and what it is */
import { computed, signal, untrack } from 'thane';
import type { Description } from '../../../playground/compiler/contract.js';
import type { Box } from './CodeGeometry.js';
import type { Span } from '../models/CodeState.js';
import type { Problem, Tip } from '../components/CodeTip.js';

export interface Subject extends Span {
  problems: Problem[];
  box: Box;
  /** The place whose type is asked for */
  position?: number;
}

const REST = 300;

export const createHover = (
  describe: (position: number) => Promise<Description | null>,
  boxAt: (position: number) => Box,
) => {
  const subject = signal<Subject | null>(null);
  const described = computed(async () => {
    const now = subject();
    const position = now?.position;
    if (position === undefined) return null;
    return { subject: now, found: await untrack(() => describe(position)) };
  });
  const found = computed(() => {
    const known = described();
    // Without the compiler the problems are still worth telling
    return known?.subject === subject() && !described.error() ? (known?.found ?? null) : null;
  });
  const tip = computed((): Tip | null => {
    const [now, type] = [subject(), found()];
    if (!now || (now.problems.length === 0 && !type)) return null;
    const { box, problems } = now;
    return { box: problems.length > 0 ? box : untrack(() => boxAt(type!.from)), problems, type: type?.text ?? '' };
  });

  let asking: ReturnType<typeof setTimeout> | undefined;
  let hiding: ReturnType<typeof setTimeout> | undefined;
  const wait = (): void => {
    clearTimeout(asking);
    clearTimeout(hiding);
  };
  const hide = (): void => {
    wait();
    subject(null);
  };
  const isThere = (next: Subject | null): boolean => {
    const now = subject();
    if (!now || !next || (now.position === undefined) !== (next.position === undefined)) return false;
    const { from, to } = found() ?? now;
    const place = next.position ?? next.from;
    return from <= place && place < Math.max(to, from + 1);
  };
  return {
    tip,
    show: subject,
    hide,
    /** The pointer is on the tip itself, or has left everything */
    hold: (isOn: boolean): void => {
      wait();
      if (!isOn) hiding = setTimeout(hide, REST / 2);
    },
    /** The pointer moved, and `look` says what is under it */
    moved: (look: () => Subject | null): void => {
      wait();
      if (tip()) {
        if (isThere(look())) return;
        hiding = setTimeout(() => subject(null), REST / 2);
      }
      asking = setTimeout(() => subject(look()), REST);
    },
  };
};

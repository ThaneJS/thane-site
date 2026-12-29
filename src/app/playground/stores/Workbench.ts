import {
  batch,
  computed,
  effect,
  onCleanup,
  signal,
  untrack,
  type AsyncComputed,
  type ReadonlySignal,
  type Signal,
} from 'thane';
import type { CompileDiagnostic, CompileResult, Place, Shipped } from '../../../playground/compiler/contract.js';
import type { RuntimeProblem } from '../../../playground/preview/messages.js';
import { building } from '../../services/Content.js';
import { askCompiler } from '../services/Compiler.js';
import { keepFiles, keptFiles, type Files, type Project } from '../services/Project.js';

export interface LogLine {
  id: number;
  level: string;
  text: string;
}

export type Target = Place | { file: string; line: number; column: number };
export type Storage = Record<'localStorage' | 'sessionStorage', Record<string, string>>;

/** A build that worked, and how the open page gets it: `null` starts the page again */
export interface Build {
  result: CompileResult;
  update: string[] | null;
}

/** A project that is open: its files, its last build, and what its app says as it runs */
export interface Workbench {
  title: string;
  files: ReadonlySignal<Files>;
  /** The names of the open files, in the order of their tabs, and the one that shows */
  tabs: ReadonlySignal<string[]>;
  active: ReadonlySignal<string>;
  /** Whether the files are other than the project came with */
  edited: ReadonlySignal<boolean>;
  /** A place to show in the editor. A new object each time, so that the same place can be asked for again */
  target: ReadonlySignal<Target | null>;

  build: ReadonlySignal<Build | undefined>;
  /** The newest result, also of a build that failed */
  result: () => CompileResult | undefined;
  isBuilding: () => boolean;
  buildError: () => Error | undefined;
  diagnostics: ReadonlySignal<CompileDiagnostic[]>;
  /** What the build printed, a line for each */
  output: ReadonlySignal<string[]>;
  /** What the project is for its visitors: worked out a while after the last change */
  shipped: AsyncComputed<Shipped | null>;
  /** Builds without waiting for a pause in the typing */
  buildNow: () => void;
  /** Builds the same files once more, as the compiler was not there */
  buildAgain: () => void;

  lines: Signal<LogLine[]>;
  problem: Signal<RuntimeProblem | null>;
  log: (level: string, text: string) => void;
  /** What the app stored, which it gets back when it starts again */
  storage: { current: Storage };

  open: (file: string) => void;
  /** Opens the file of a place and shows it there */
  go: (place: Target) => void;
  close: (file: string) => void;
  write: (file: string, text: string) => void;
  /** Puts in other files in the place of all */
  replaceAll: (files: Files) => void;
  add: (file: string, text?: string) => void;
  rename: (from: string, to: string) => void;
  remove: (file: string) => void;
  /** Puts `file` in the place of `before` in the list */
  move: (file: string, before: string) => void;
  reset: () => void;
  project: () => Project;
}

const same = (a: Files, b: Files): boolean => {
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every((name) => a[name] === b[name]);
};
const PAUSE = 260;

/**
 * Opens a project. Called in the setup of the component that shows it, whose end is its end. `opens` is the file that
 * shows first, and `keep: false` leaves out what was changed in it before.
 */
export const createWorkbench = (project: Project, options: { opens?: string; key?: string } = {}): Workbench => {
  const key = options.key ?? project.id;
  const start = building ? project.files : (keptFiles(key) ?? project.files);
  const first = (files: Files): string => {
    if (options.opens && options.opens in files) return options.opens;
    const names = Object.keys(files);
    return (
      names.find((name) => /\.(component|page)\.ts$/.test(name)) ??
      names.find((name) => name.endsWith('.ts')) ??
      names[0] ??
      ''
    );
  };

  const files = signal<Files>(start);
  const active = signal(first(start));
  const tabs = signal<string[]>([first(start)]);
  const target = signal<Target | null>(null);
  const edited = computed(() => !same(files(), project.files));

  // ---- Building

  /** The files a build starts with: the ones of the last pause in the typing */
  const settled = signal<Files>(start);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const settle = () => {
    clearTimeout(timer);
    settled(files());
  };
  effect(() => {
    files();
    clearTimeout(timer);
    timer = setTimeout(settle, PAUSE);
  });
  onCleanup(() => clearTimeout(timer));

  let opened = false;
  /** A build whose result no page got, as a newer one overtook it: the page then lacks what it changed */
  let overtaken = false;
  const latest = computed(async (cancelled) => {
    const sources = settled();
    if (building) return undefined;
    const fresh = !opened;
    opened = true;
    const result = await askCompiler('compile', { files: sources, options: { hot: true, fresh } });
    if (cancelled.aborted) {
      overtaken = true;
      return undefined;
    }
    const update = overtaken ? null : (result.update ?? null);
    if (result.ok) overtaken = false;
    return { result, update };
  });
  /** The last build that worked goes on running while the next has errors */
  let last: Build | undefined;
  const build = computed(() => {
    const now = latest();
    if (now?.result.ok) last = now;
    return last;
  });
  const shipped = computed(async (cancelled) => {
    const now = build();
    if (!now) return null;
    await new Promise((resolve) => setTimeout(resolve, 900));
    cancelled.throwIfAborted();
    return askCompiler('ship', { files: untrack(settled) });
  });
  const output = signal<string[]>([]);
  effect(() => {
    const result = latest()?.result;
    if (!result) return;
    const time = new Date().toLocaleTimeString('en-GB');
    const { length } = Object.keys(result.modules);
    const text = result.ok
      ? `${time}  Built ${length} modules in ${Math.round(result.stats.ms)} ms.`
      : `${time}  Refused, after ${Math.round(result.stats.ms)} ms:\n${result.diagnostics.map((one) => `  ${one.file ?? ''}:${one.line ?? ''}  ${one.code}  ${one.message}${one.fix ? `\n    fix: ${one.fix}` : ''}`).join('\n')}`;
    output([...untrack(output).slice(-60), text]);
  });
  const diagnostics = computed(() => latest()?.result.diagnostics ?? []);

  // ---- The app as it runs

  const lines = signal<LogLine[]>([]);
  const problem = signal<RuntimeProblem | null>(null);
  let count = 0;
  const log = (level: string, text: string) => lines([...untrack(lines).slice(-499), { id: count++, level, text }]);
  const storage = { current: { localStorage: {}, sessionStorage: {} } as Storage };

  // ---- Keeping the work

  let saving: ReturnType<typeof setTimeout> | undefined;
  const save = () => keepFiles(key, untrack(edited) ? untrack(files) : null);
  if (!building) {
    effect(() => {
      files();
      clearTimeout(saving);
      saving = setTimeout(save, 400);
    });
    const leaving = () => save();
    window.addEventListener('pagehide', leaving);
    onCleanup(() => {
      window.removeEventListener('pagehide', leaving);
      clearTimeout(saving);
      save();
    });
  }

  // ---- What can be done with it

  const open = (file: string) => {
    if (!(file in files())) return;
    batch(() => {
      if (!tabs().includes(file)) tabs([...tabs(), file]);
      active(file);
    });
  };
  const replaceAll = (next: Files) =>
    batch(() => {
      files(next);
      const open = tabs().filter((name) => name in next);
      tabs(open.length > 0 ? open : [first(next)]);
      if (!(active() in next)) active(tabs()[0]!);
    });

  return {
    title: project.title,
    files,
    tabs,
    active,
    edited,
    target,
    build,
    result: () => latest()?.result,
    isBuilding: () => latest.loading(),
    buildError: () => latest.error(),
    diagnostics,
    output,
    shipped,
    buildNow: settle,
    buildAgain: () => latest.reload(),
    lines,
    problem,
    log,
    storage,
    open,
    go: (place) =>
      batch(() => {
        open(place.file);
        target(place);
      }),
    close: (file) => {
      const all = tabs();
      const at = all.indexOf(file);
      if (all.length < 2 || at === -1) return;
      batch(() => {
        tabs(all.filter((name) => name !== file));
        if (active() === file) active(all[at + 1] ?? all[at - 1]!);
      });
    },
    write: (file, text) => {
      if (files()[file] !== text) files({ ...files(), [file]: text });
    },
    replaceAll,
    add: (file, text = '') => {
      if (file in files()) return;
      files({ ...files(), [file]: text });
      open(file);
    },
    rename: (from, to) => {
      if (!(from in files()) || to in files()) return;
      const swap = (name: string) => (name === from ? to : name);
      batch(() => {
        files(Object.fromEntries(Object.entries(files()).map(([name, text]) => [swap(name), text])));
        tabs(tabs().map(swap));
        active(swap(active()));
      });
    },
    remove: (file) => {
      const { [file]: _gone, ...rest } = files();
      if (Object.keys(rest).length > 0) replaceAll(rest);
    },
    move: (file, before) => {
      const entries = Object.entries(files());
      const from = entries.findIndex(([name]) => name === file);
      const to = entries.findIndex(([name]) => name === before);
      if (from === -1 || to === -1 || from === to) return;
      entries.splice(to, 0, ...entries.splice(from, 1));
      files(Object.fromEntries(entries));
    },
    reset: () => {
      storage.current = { localStorage: {}, sessionStorage: {} };
      replaceAll(project.files);
    },
    project: () => ({ id: project.id, title: project.title, files: files() }),
  };
};

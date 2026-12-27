/** Runs an example of the site: the module the build made of it, in a shadow root of its own */
import { signal, type ReadonlySignal } from 'thane';
import { showValue } from '../../playground/preview/show-value.js';
import { building } from './content.service.js';
import { pressAgain } from './early-press.service.js';

export interface LogLine {
  id: number;
  level: string;
  text: string;
}

type Logger = Record<string, (...values: unknown[]) => void>;
type Start = (target: HTMLElement, root: ShadowRoot, log: Logger) => { destroy(): void };

/** The look of a plain page, which every example starts from */
let base: Promise<CSSStyleSheet> | undefined;
const baseStyles = (): Promise<CSSStyleSheet> =>
  (base ??= fetch('/example.css')
    .then((response) => response.text())
    .then((css) => new CSSStyleSheet().replace(css)));

export interface LoadedExample {
  /** What it logged, and what it stopped with */
  lines: ReadonlySignal<LogLine[]>;
  problem: ReadonlySignal<string>;
  /** Puts it into `place`, over what the page showed of it, and starts it. Gives what ends it */
  start(place: HTMLElement): () => void;
}

/** The first look of an example, for the page's file: the build makes a shadow root of this template */
const keepFirstLook = (place: HTMLElement, root: ShadowRoot, sheet: CSSStyleSheet): void => {
  const styles = root.adoptedStyleSheets
    .filter((one) => one !== sheet)
    .map((one) => [...one.cssRules].map((rule) => rule.cssText).join('\n'))
    .join('\n');
  const first = document.createElement('template');
  first.dataset['firstState'] = '';
  first.innerHTML = `<style>${styles}</style>${root.innerHTML}`;
  place.append(first);
};

export const loadExample = async (module: string, wanted: AbortSignal): Promise<LoadedExample> => {
  const address = new URL(module, location.href).href;
  const [{ start: run }, sheet] = await Promise.all([import(address) as Promise<{ start: Start }>, baseStyles()]);
  wanted.throwIfAborted();

  const lines = signal<LogLine[]>([]);
  const problem = signal('');
  let count = 0;
  const add = (level: string, text: string): void => {
    lines([...lines().slice(-99), { id: count++, level, text }]);
  };
  const log: Logger = Object.fromEntries(
    ['log', 'info', 'warn', 'error', 'debug'].map((level) => [
      level,
      (...values: unknown[]) => add(level, values.map(showValue).join(' ')),
    ]),
  );
  const fail = (error: unknown): void => {
    add('error', showValue(error));
    problem(showValue(error));
  };
  // An error in the example's file is told from the page's own by the file it is in
  const failed = (event: ErrorEvent | PromiseRejectionEvent): void => {
    const error: unknown = 'reason' in event ? event.reason : event.error;
    const where = 'filename' in event ? event.filename : '';
    if (where !== address && !String((error as Error | undefined)?.stack ?? '').includes(address)) return;
    event.preventDefault();
    fail(error);
  };

  return {
    lines,
    problem,
    start: (place) => {
      const host = document.createElement('div');
      host.className = 'example-host';
      const root = host.attachShadow({ mode: 'open' });
      root.adoptedStyleSheets = [sheet];
      const target = document.createElement('div');
      target.className = 'example-root';
      root.append(target);
      place.replaceChildren(host);
      window.addEventListener('error', failed);
      window.addEventListener('unhandledrejection', failed);

      let handle: { destroy(): void } | undefined;
      try {
        handle = run(target, root, log);
      } catch (error) {
        fail(error);
      }
      pressAgain(host, root, true);
      if (building) setTimeout(() => keepFirstLook(place, root, sheet), 60);
      return () => {
        window.removeEventListener('error', failed);
        window.removeEventListener('unhandledrejection', failed);
        handle?.destroy();
      };
    },
  };
};

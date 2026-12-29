import { mount, unmount, type Component, type MountHandle } from 'thane';
import { building } from './Content.js';
import { forgetPresses, pressAgain } from './EarlyPress.js';

/**
 * The parts of an article that do something. The build writes each as an element with its data
 * (`<div data-island="chart" data-props="…">`) around what a reader without a script needs. Here its component is
 * mounted in that element, when it comes near the window: its script is loaded then, and not with the page.
 */

export interface IslandProps {
  /** The element of the article it is in, with its data */
  host: HTMLElement;
  /** What the element held: the build's own HTML, or what the component made of it when the page was written */
  content: DocumentFragment;
}
type Island = Component<IslandProps>;

const ISLANDS: Record<string, () => Promise<Island>> = {
  code: () => import('../islands/components/CodeWindow.js').then((module) => module.CodeWindow),
  shell: () => import('../islands/components/ShellBlock.js').then((module) => module.ShellBlock),
  chart: () => import('../islands/components/Chart.js').then((module) => module.BarChart),
  stat: () => import('../islands/components/StatTile.js').then((module) => module.StatTile),
  race: () => import('../islands/components/ReplayRace.js').then((module) => module.ReplayRace),
  device: () => import('../islands/components/DeviceRun.js').then((module) => module.DeviceRun),
  prompt: () => import('../islands/components/CopyPrompt.js').then((module) => module.CopyPrompt),
  filter: () => import('../islands/components/ListFilter.js').then((module) => module.ListFilter),
};

const start = async (host: HTMLElement, handles: MountHandle[], stopped: () => boolean): Promise<void> => {
  if (host.dataset['started'] !== undefined) return;
  host.dataset['started'] = '';
  // Without its script, offline or after a new release, the part stays as the build wrote it, which can be read
  const island = await ISLANDS[host.dataset['island']!]!().catch(() => undefined);
  if (!island || stopped()) {
    delete host.dataset['started'];
    return;
  }
  const content = document.createDocumentFragment();
  content.append(...host.childNodes);
  handles.push(mount(island, { target: host, props: { host, content } }));
  pressAgain(host, host);
};

/** Starts the islands of an article as they come into view, and gives the function that stops them */
export const startIslands = (article: HTMLElement): (() => void) => {
  const handles: MountHandle[] = [];
  let stopped = false;
  const hosts = [...article.querySelectorAll<HTMLElement>('[data-island]')];
  let observer: IntersectionObserver | undefined;
  // What the build saw is not what is there now: every component starts anew
  for (const host of hosts) delete host.dataset['started'];
  if (building) {
    for (const host of hosts) void start(host, handles, () => stopped);
  } else {
    observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer!.unobserve(target);
          void start(target as HTMLElement, handles, () => stopped);
        }
      },
      { rootMargin: '300px' },
    );
    for (const host of hosts) observer.observe(host);
  }
  return () => {
    stopped = true;
    forgetPresses();
    observer?.disconnect();
    for (const handle of handles) unmount(handle);
  };
};

/** Opens the folds around the element an address names, and shows the lines of code it names */
export const reveal = (hash: string): void => {
  if (hash.length < 2) return;
  const [id, lines] = decodeURIComponent(hash.slice(1)).split(':');
  const target = document.getElementById(id!);
  if (!target) return;
  for (let fold = target.closest('details'); fold; fold = fold.parentElement?.closest('details') ?? null)
    fold.open = true;
  if (lines) target.dispatchEvent(new CustomEvent('show-lines', { detail: lines }));
  if (lines || target.closest('details')) target.scrollIntoView();
};

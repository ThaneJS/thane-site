import { defineComponent, effect, html, onCleanup, ref, signal, untrack, when } from 'thane';
import type { FromFrame, ToFrame } from '../../playground/preview/messages.js';
import { building } from '../services/content.service.js';
import { theme } from '../services/preferences.store.js';
import styles from './app-preview.component.css';
import { compiler, compilerProgress, runtime } from './compiler.service.js';
import { sourceLine } from './lines.js';
import type { Build, Workbench } from './workbench.js';

const PREVIEW = import.meta.env.THANE_SITE_PREVIEW ?? '/preview';
/** How long an app may be busy before the page offers to stop it, and how long it may take to start */
const PATIENCE = 4000;
const START_PATIENCE = 12_000;

let plainLook: Promise<string> | undefined;
const loadPlainLook = (): Promise<string> => (plainLook ??= fetch('/example.css').then((response) => response.text()));

const isDark = window.matchMedia('(prefers-color-scheme: dark)');
const shownTheme = () => (theme() === 'system' ? (isDark.matches ? 'dark' : 'light') : (theme() as 'dark' | 'light'));

interface AppPreviewProps {
  bench: Workbench;
  title: string;
}

/** The app as it runs, in a frame of its own. A new build runs in the open page where that keeps what the page holds */
export const AppPreview = defineComponent<AppPreviewProps>(({ props }) => {
  const bench = untrack(() => props.bench);
  const place = ref<HTMLElement>();
  const typed = ref<HTMLInputElement>();
  const address = signal({ path: '/', back: false, forward: false });
  /**
   * `stuck`: the app has not answered for a while. `held`: the visitor stopped it. `silent`: it does not start, as
   * the browser still runs the one that was stopped
   */
  const state = signal<'waiting' | 'running' | 'stuck' | 'held' | 'silent'>('waiting');
  /** Every line of what the app stopped with, over the app until it is closed */
  const overlay = signal(true);

  let frame: HTMLIFrameElement | undefined;
  /** The modules the open page has, by name */
  let given: Record<string, string> = {};
  let started = false;
  let answered = 0;

  const tell = (message: ToFrame) => frame?.contentWindow?.postMessage(message, '*');

  const run = async (build: Build, path: string) => {
    const [thane, look] = await Promise.all([runtime.load(), loadPlainLook()]);
    if (!place.el.isConnected) return;
    const files = untrack(bench.files);
    const html = files['index.html'];
    given = build.result.modules;
    started = false;
    const next = document.createElement('iframe');
    next.title = `Result of ${props.title}`;
    next.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox');
    next.src = PREVIEW;
    next.addEventListener('load', () =>
      next.contentWindow?.postMessage(
        {
          type: 'start',
          runtime: thane,
          modules: build.result.modules,
          entry: build.result.entry,
          html,
          styles: html === undefined ? look : undefined,
          files: Object.fromEntries(
            Object.entries(files).flatMap(([name, text]) =>
              name.startsWith('public/') ? [[name.slice('public'.length), text]] : [],
            ),
          ),
          path,
          storage: bench.storage.current,
          theme: shownTheme(),
        } satisfies ToFrame,
        '*',
      ),
    );
    frame = next;
    answered = performance.now();
    place.el.replaceChildren(next);
  };
  const restart = (path = untrack(address).path) => {
    const build = untrack(bench.build);
    if (!build) return;
    bench.lines([]);
    bench.problem(null);
    overlay(true);
    state('running');
    void run(build, path);
  };
  const stop = () => {
    frame?.remove();
    frame = undefined;
    state('held');
  };

  const heard = ({ data, source }: MessageEvent<FromFrame>) => {
    if (!frame || source !== frame.contentWindow) return;
    answered = performance.now();
    if (state() === 'stuck' || state() === 'silent') state('running');
    switch (data.type) {
      case 'started':
        started = true;
        return;
      case 'log':
        return bench.log(data.level, data.text);
      case 'clear':
        return bench.lines([]);
      case 'problem': {
        const { message, module, line, column } = data;
        const file = module?.slice('app:/'.length);
        const from = file && line ? sourceLine(bench.files()[file] ?? '', given[module!] ?? '', line) : undefined;
        overlay(true);
        bench.problem({ message, module: file, line: from, column });
        return bench.log('error', message);
      }
      case 'address':
        return address({ path: data.path, back: data.back, forward: data.forward });
      case 'open':
        return restart(data.path);
      case 'storage':
        bench.storage.current = { ...bench.storage.current, [data.name]: data.entries };
        return;
      case 'restart':
        return restart();
    }
  };

  const startAgain = () => {
    compiler.reload();
    bench.buildAgain();
  };
  const goTo = () =>
    restart(
      new URL(typed.el.value || '/', 'http://app').pathname + new URL(typed.el.value || '/', 'http://app').search,
    );

  return {
    template: html`
      <div class="bar">
        <button
          class="window-tool"
          title="Back"
          aria-label="Back"
          disabled=${!address().back}
          @click=${tell({ type: 'go', delta: -1 })}
        >
          <i class="icon i-arrow back"></i>
        </button>
        <button
          class="window-tool"
          title="Forward"
          aria-label="Forward"
          disabled=${!address().forward}
          @click=${tell({ type: 'go', delta: 1 })}
        >
          <i class="icon i-arrow"></i>
        </button>
        <button class="window-tool" title="Start the app again" aria-label="Start the app again" @click=${restart()}>
          <i class="icon i-reset"></i>
        </button>
        <form @submit.prevent=${goTo}>
          <input
            ${typed}
            aria-label="Address in the app"
            value=${address().path}
            spellcheck="false"
            autocomplete="off"
          />
        </form>
      </div>
      <div class="stage">
        <div class="frame" ${place}></div>
        ${when(
          compiler.loading() || (compiler() && !bench.result() && !bench.buildError()),
          html`
            <div class="note" role="status">
              <p>${compiler.loading() ? 'The compiler is loading: 14 MB, once.' : 'The first build is running.'}</p>
              <progress max="1" value=${compiler() ? 1 : compilerProgress()} aria-label="The compiler"></progress>
            </div>
          `,
        )}
        ${when(
          compiler.error(),
          html`
            <div class="note" role="alert">
              <p>The compiler could not be loaded. ${compiler.error()?.message}</p>
              <button class="button small" @click=${startAgain}>Try again</button>
            </div>
          `,
        )}
        ${when(
          compiler() && bench.result() && !bench.build(),
          html`<div class="note"><p>The build refuses this. The app runs here when it builds.</p></div>`,
        )}
        ${when(
          state() === 'silent',
          html`
            <div class="note" role="alert">
              <p>The app does not start. Reload the page: your code is kept.</p>
            </div>
          `,
        )}
        ${when(
          state() === 'stuck' || state() === 'held',
          html`
            <div class="note" role="alert">
              <p
                >${state() === 'held' ? 'The app is stopped. Your code is kept.' : 'The app does not answer: a loop may never end.'}</p
              >
              ${when(state() === 'stuck', html`<button class="button small primary" @click=${stop}>Stop it</button>`)}
              ${when(state() === 'held', html`<button class="button small primary" @click=${restart()}>Start it again</button>`)}
            </div>
          `,
        )}
        ${when(
          overlay() ? bench.problem() : null,
          (problem) => html`
            <div class="stopped" role="alert">
              <p class="what">${problem.message}</p>
              ${when(
                problem.module,
                (file) => html`
                  <p>
                    ${when(
                      problem.line,
                      (line) =>
                        html`<button class="where" @click=${bench.target({ file, line, column: 1 })}
                          >${file}, line ${line}</button
                        >`,
                      html`<span>In ${file}</span>`,
                    )}
                  </p>
                `,
              )}
              <button class="window-tool" aria-label="Close" title="Close" @click=${overlay(false)}
                ><i class="icon i-close"></i
              ></button>
            </div>
          `,
        )}
      </div>
    `,
    styles,
    onMount: () => {
      if (building) return;
      window.addEventListener('message', heard);
      const asking = setInterval(() => {
        if (!frame || document.hidden) {
          answered = performance.now();
          return;
        }
        if (performance.now() - answered > (started ? PATIENCE : START_PATIENCE) && untrack(state) === 'running')
          state(started ? 'stuck' : 'silent');
        tell({ type: 'ping' });
      }, 1000);
      const followSystem = () => tell({ type: 'theme', theme: shownTheme() });
      isDark.addEventListener('change', followSystem);
      onCleanup(() => {
        window.removeEventListener('message', heard);
        isDark.removeEventListener('change', followSystem);
        clearInterval(asking);
        frame = undefined;
      });
      effect(() => tell({ type: 'theme', theme: shownTheme() }));
      effect(() => {
        const build = bench.build();
        if (!build) return;
        untrack(() => {
          const { modules } = build.result;
          const names = Object.keys(modules).filter((name) => modules[name] !== given[name]);
          if (frame && started && names.length === 0) return;
          const order = build.update;
          // A stylesheet has no part in the order: the modules that import it run again with the new one
          const covered = order !== null && names.every((name) => order.includes(name) || name.endsWith('.css'));
          // An app that stopped with an error may never have come to its first component: it starts again
          if (!frame || !started || !covered || bench.problem()) return restart();
          bench.problem(null);
          given = modules;
          tell({
            type: 'update',
            order,
            modules: Object.fromEntries([...names, ...order].map((name) => [name, modules[name]!])),
          });
        });
      });
    },
  };
});

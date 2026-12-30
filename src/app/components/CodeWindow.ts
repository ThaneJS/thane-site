import {
  computed,
  defineComponent,
  effect,
  html,
  onCleanup,
  ref,
  repeat,
  signal,
  untrack,
  when,
  type Fragment,
} from 'thane';
import type { CodeWindowData } from '../models/Code.js';
import { announce } from '../stores/Announcement.js';
import { intoLines } from '../services/CodeLines.js';
import { pressAgain } from '../services/EarlyPress.js';
import { loadExample } from '../services/ExampleRunner.js';
import { nearWindow } from '../services/NearWindow.js';
import { strings } from '../services/Strings.js';
import { CopyButton } from './CopyButton.js';
import styles from './CodeWindow.css';
import { DiagnosticCard } from './DiagnosticCard.js';

type Output = 'result' | 'console';

const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(bytes < 100_000 ? 1 : 0)} KB`;

/**
 * Every piece of code on the site: its files, what it does when it runs, what the build says of it and how much it ships.
 * It is locked: it is read, used, copied and opened in the playground, and not edited here. The code stands between its
 * tags, a block for each file of each side.
 */
export const CodeWindow = defineComponent<CodeWindowData & { children: Fragment }>(({ props }) => {
  // An article does not change while it shows, so its data is read once
  const { id, anchor, kind, title, sides, run, height, shared, ...given } = untrack(() => ({ ...props }));
  const name = anchor ?? id;
  const host = ref<HTMLElement>();
  const panes = ref<HTMLElement>();
  const place = ref<HTMLElement>();
  /** The panel of each file, by its side */
  let code: HTMLElement[][] = [];

  const side = signal(0);
  const file = signal(0);
  const output = signal<Output>('result');
  const wrapped = signal(given.wrapped ?? false);
  const folded = signal(true);
  /** It has come near the window, and need not wait for its button */
  const wanted = signal(false);
  const waits = signal(run === 'click');

  const chosen = computed(() => sides[side()]!);
  const shown = computed(() => chosen().files[file()] ?? chosen().files[0]!);
  const runs = computed(() => Boolean(chosen().module));
  const framed = computed(() => chosen().frame ?? '');
  const hasResult = sides.some((one) => one.module || one.frame);
  const broken = computed(() => (chosen().diagnostics?.length ?? 0) > 0);
  const long = computed(() => kind !== 'compiled' && shown().lines > 40);
  const several = sides.length > 1;

  const pane = (): HTMLElement => code[side()]![file()] ?? code[side()]![0]!;
  const linesOf = (one: HTMLElement): NodeListOf<HTMLElement> => one.querySelectorAll('.line');

  const choose = (next: number) => {
    side(next);
    file(0);
    output('result');
  };

  /** Goes up when the example is to start again */
  const round = signal(0);
  const example = computed(async (cancelled) => {
    round();
    const address = wanted() && !waits() ? chosen().module : undefined;
    return address ? loadExample(address, cancelled) : undefined;
  });
  const lines = computed(() => example()?.lines() ?? []);
  const problem = computed(() => example.error()?.message ?? example()?.problem() ?? '');

  const reset = () => {
    const frame = place.el.querySelector('iframe');
    // The frame may be at another address of the example by now
    if (frame) frame.src = framed();
    else round(round() + 1);
    announce('The example starts again');
  };

  /** Marks the lines an address names, `3` or `3-5`, in the file that shows */
  const markLines = (range: string) => {
    const [from = 0, to = from] = range.split('-').map(Number);
    if (long() && to > 40) folded(false);
    for (const line of panes.el.querySelectorAll('.line.linked')) line.classList.remove('linked');
    const all = linesOf(pane());
    for (let at = from; at <= to; at++) all[at - 1]?.classList.add('linked');
    all[from - 1]?.scrollIntoView({ block: 'center' });
  };

  /** A click on a line's number puts the line into the address, and one with shift a range */
  let first = 0;
  const pointed = (event: MouseEvent) => {
    const line = (event.target as Element).closest<HTMLElement>('.line');
    if (!line || event.clientX - line.getBoundingClientRect().left > 34) return;
    const at = [...linesOf(pane())].indexOf(line) + 1;
    const range = event.shiftKey && first ? `${Math.min(first, at)}-${Math.max(first, at)}` : `${at}`;
    if (!event.shiftKey) first = at;
    history.replaceState(history.state, '', `#${name}:${range}`);
    markLines(range);
  };

  return {
    template: html`
      <div
        class="window code-window"
        id=${name}
        data-early
        class:wrapped=${wrapped()}
        class:folded=${long() && folded()}
        class:with-result=${hasResult}
        ${host}
      >
        <div class="window-bar">
          <div class="window-tabs" role="group" aria-label="Files of ${title}">
            ${repeat(
              several ? sides : [],
              (one, index) => html`
                <button class="side-tab" aria-pressed=${side() === index ? 'true' : 'false'} @click=${choose(index)}>
                  ${one.label}
                </button>
              `,
              { key: 'name' },
            )}
            ${repeat(
              chosen().files,
              (one, index) => html`
                <button class="file-tab" aria-pressed=${file() === index ? 'true' : 'false'} @click=${file(index)}>
                  ${one.name}
                </button>
              `,
              { key: 'name' },
            )}
          </div>
          <div class="window-tools">
            ${when(
              hasResult,
              html`<span class="locked" title="Read only: open it in the playground to change it"
                ><i class="icon i-lock" role="img" aria-label="Read only"></i
              ></span>`,
            )}
            <button
              class="window-tool"
              aria-pressed=${wrapped() ? 'true' : 'false'}
              title="Wrap long lines"
              aria-label="Wrap long lines"
              @click=${wrapped(!wrapped())}
            >
              <i class="icon i-wrap"></i>
            </button>
            ${CopyButton({
              text: () => `${location.origin}${location.pathname}#${name}`,
              label: 'Copy link to this example',
              icon: 'link',
              look: 'window-tool',
            })}
            ${CopyButton({
              text: () => `${pane().textContent.replace(/\n+$/, '')}\n`,
              label: `Copy ${shown().name}`,
              word: strings.copy,
              look: 'window-tool copy',
            })}
          </div>
        </div>
        <div class="window-body">
          <div class="window-code">
            <div class="panes" ${panes} @click=${pointed}>${props.children}</div>
            ${when(
              long(),
              html`
                <button class="unfold" aria-expanded=${folded() ? 'false' : 'true'} @click=${folded(!folded())}>
                  ${folded() ? `Show all ${shown().lines} lines` : 'Show less'}
                </button>
              `,
            )}
          </div>
          ${when(
            hasResult,
            html`
              <div class="window-result" class:is-broken=${broken()}>
                <div class="result-bar">
                  <div role="group" aria-label="Output of ${title}">
                    <button aria-pressed=${output() === 'result' ? 'true' : 'false'} @click=${output('result')}>
                      ${broken() ? 'Build' : 'Result'}
                    </button>
                    ${when(
                      runs(),
                      html`
                        <button aria-pressed=${output() === 'console' ? 'true' : 'false'} @click=${output('console')}>
                          Console${lines().length > 0 ? ` (${lines().length})` : ''}
                        </button>
                      `,
                    )}
                  </div>
                  ${when(
                    !broken() && !waits(),
                    html`
                      <button
                        class="window-tool"
                        title="Reset the result"
                        aria-label="Reset the result"
                        @click=${reset}
                      >
                        <i class="icon i-reset"></i>
                      </button>
                    `,
                  )}
                </div>
                <div class="result" style="min-height: ${height ?? 96}px" hidden=${output() !== 'result' || broken()}>
                  <div class="result-place" role="group" aria-label="Result of ${title}" ${place}></div>
                  ${when(
                    waits(),
                    html`
                      <button class="button small run" @click=${waits(false)}><i class="icon i-play"></i> Run</button>
                    `,
                  )}
                  ${when(problem(), (text) => html`<p class="example-error" role="alert">This example stopped: ${text}</p>`)}
                </div>
                ${when(
                  broken() && output() === 'result',
                  html`<div>${DiagnosticCard({ diagnostics: chosen().diagnostics ?? [] })}</div>`,
                )}
                <div class="console" hidden=${output() !== 'console'}>
                  ${repeat(lines(), (line) => html`<p class="log ${line.level}">${line.text}</p>`, {
                    key: 'id',
                    empty: html`<p class="log none">Nothing has been logged yet.</p>`,
                  })}
                </div>
              </div>
            `,
          )}
        </div>
        ${when(
          hasResult,
          html`
            <div class="window-status">
              ${when(
                broken(),
                html`<span class="fails">The build refuses this</span>`,
                html`<span class="builds"
                  >Builds${chosen().gzip ? `, ships ${kilobytes(chosen().gzip!)} compressed` : ''}</span
                >`,
              )}
              ${when(
                kind === 'error' && several,
                html`
                  <button class="button small" class:primary=${broken()} @click=${choose(broken() ? 1 : 0)}
                    >${broken() ? 'Apply the fix' : 'Undo the fix'}</button
                  >
                `,
              )}
              ${when(
                shared,
                html`
                  <a class="open" href="/playground?example=${id}">
                    Open in the playground <i class="icon i-arrow"></i>
                  </a>
                `,
              )}
            </div>
          `,
        )}
      </div>
    `,
    styles,
    onMount: () => {
      const blocks = [...panes.el.querySelectorAll('pre')];
      code = sides.map((one) =>
        one.files.map(({ name: label, added = [], removed = [] }) => {
          const block = blocks.shift()!;
          intoLines(block.querySelector('code')!).forEach((line, at) => {
            line.classList.toggle('add', added.includes(at + 1));
            line.classList.toggle('del', removed.includes(at + 1));
          });
          const panel = document.createElement('div');
          panel.role = 'tabpanel';
          panel.ariaLabel = several && one.label ? `${one.label}, ${label}` : label;
          block.replaceWith(panel);
          panel.append(block);
          return panel;
        }),
      );
      // The rest of a wrapped line starts further in than the line itself does
      effect(() => {
        if (!wrapped()) return;
        for (const line of linesOf(panes.el))
          line.style.setProperty('--indent', String(Math.max(0, line.textContent.search(/\S/))));
      });
      // The panel of the chosen file shows; the others stay in the page, for a reader without a script and a search
      effect(() => {
        const current = pane();
        for (const one of code.flat()) one.hidden = one !== current;
      });
      if (hasResult) {
        effect(() => {
          const loaded = example();
          // What the example logs as it starts is no reason to start it again
          if (loaded) onCleanup(untrack(() => loaded.start(place.el)));
        });
        effect(() => {
          const address = framed();
          if (!address || !wanted() || waits()) return;
          const frame = document.createElement('iframe');
          frame.title = `Result of ${title}`;
          // What the page inside shows is its own, and no part of the file that the build writes of this one
          frame.loading = document.prerendering ? 'lazy' : 'eager';
          frame.src = address;
          frame.style.height = `${height ?? 260}px`;
          place.el.replaceChildren(frame);
        });
        nearWindow(host.el, () => wanted(true));
      }
      pressAgain(host.el, host.el);
      const show = (event: Event) => markLines((event as CustomEvent<string>).detail);
      host.el.addEventListener('show-lines', show);
      onCleanup(() => host.el.removeEventListener('show-lines', show));
    },
  };
});

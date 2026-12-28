import { computed, defineComponent, effect, html, onCleanup, ref, repeat, signal, untrack, when } from 'thane';
import { navigate } from 'thane/router';
import type { CodeWindowData } from '../models/code.model.js';
import { announce } from '../services/announcement.store.js';
import { building } from '../services/content.service.js';
import { loadExample } from '../services/example-runner.service.js';
import type { IslandProps } from '../services/islands.service.js';
import { strings } from '../strings.js';
import { CopyButton } from '../ui/copy-button.component.js';
import { DiagnosticCard } from './diagnostic-card.component.js';

type Output = 'result' | 'console' | 'ships';

const kilobytes = (bytes: number): string => `${(bytes / 1000).toFixed(bytes < 100_000 ? 1 : 0)} KB`;

/**
 * Every piece of code on the site: its files, what it does when it runs, what the build says of it and what it ships.
 * It is locked: it is read, used, copied and opened in the playground, and not edited here.
 */
export const CodeWindow = defineComponent<IslandProps>(({ props }) => {
  // An article does not change while it shows, so its data is read once
  const data = untrack(() => JSON.parse(props.host.dataset['props']!) as CodeWindowData);
  const panes = ref<HTMLElement>();
  const place = ref<HTMLElement>();
  const code = untrack(() => [...props.content.querySelectorAll<HTMLElement>('pre[data-file]')]);

  const side = signal(0);
  const file = signal(0);
  const output = signal<Output>('result');
  const wrapped = signal(data.wrapped ?? false);
  const folded = signal(true);
  const wanted = signal(data.run !== 'click');

  const chosen = computed(() => data.sides[side()]!);
  const shown = computed(() => chosen().files[file()] ?? chosen().files[0]!);
  const runs = computed(() => Boolean(chosen().module));
  const framed = computed(() => chosen().frame ?? '');
  const hasResult = data.sides.some((one) => one.module || one.frame);
  const broken = computed(() => (chosen().diagnostics?.length ?? 0) > 0);
  const long = computed(() => data.kind !== 'compiled' && shown().lines > 40);

  const pane = (): HTMLElement => {
    const name = String(side());
    return code.find((one) => one.dataset['side'] === name && one.dataset['file'] === shown().name) ?? code[0]!;
  };

  const choose = (next: number) => {
    side(next);
    file(0);
    output('result');
  };

  /** Goes up when the example is to start again */
  const round = signal(0);
  const example = computed(async (cancelled) => {
    round();
    const address = wanted() ? chosen().module : undefined;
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

  const shipped = computed(async (cancelled) => {
    const address = output() === 'ships' ? chosen().module : undefined;
    return address ? (await fetch(address, { signal: cancelled })).text() : '';
  });

  /** Marks the lines an address names, `3` or `3-5`, in the file that shows */
  const markLines = (range: string) => {
    const [from = 0, to = from] = range.split('-').map(Number);
    if (long() && to > 40) folded(false);
    for (const one of code) for (const line of one.querySelectorAll('.line.linked')) line.classList.remove('linked');
    const all = pane().querySelectorAll('.line');
    for (let at = from; at <= to; at++) all[at - 1]?.classList.add('linked');
    all[from - 1]?.scrollIntoView({ block: 'center' });
  };

  /** A click on a line's number puts the line into the address, and one with shift a range */
  let first = 0;
  const pointed = (event: MouseEvent) => {
    const line = (event.target as Element).closest<HTMLElement>('.line');
    if (!line || event.clientX - line.getBoundingClientRect().left > 34) return;
    const at = [...pane().querySelectorAll('.line')].indexOf(line) + 1;
    const range = event.shiftKey && first ? `${Math.min(first, at)}-${Math.max(first, at)}` : `${at}`;
    if (!event.shiftKey) first = at;
    history.replaceState(history.state, '', `#${props.host.id}:${range}`);
    markLines(range);
  };

  return {
    template: html`
      <div class="window" class:wrapped=${wrapped()} class:folded=${long() && folded()} class:with-result=${hasResult}>
        <div class="window-bar">
          <div class="window-tabs" role="group" aria-label="Files of ${data.title}">
            ${repeat(
              data.sides.length > 1 ? data.sides : [],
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
                  ${one.label}
                </button>
              `,
              { key: 'name' },
            )}
          </div>
          <div class="window-tools">
            ${when(
              hasResult,
              html`<span class="locked" title="Read only: open it in the playground to change it"
                ><i class="icon i-lock"></i><span class="visually-hidden">Read only</span></span
              >`,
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
              text: () => `${location.origin}${location.pathname}#${props.host.id}`,
              label: 'Copy link to this example',
              icon: 'link',
              look: 'window-tool',
            })}
            ${CopyButton({
              text: () => `${pane().textContent.replace(/\n+$/, '')}\n`,
              label: `Copy ${shown().label}`,
              word: strings.copy,
              look: 'window-tool copy',
            })}
          </div>
        </div>
        <div class="window-body">
          <div class="window-code">
            <div class="panes" ${panes} @click=${pointed}></div>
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
                  <div role="group" aria-label="Output of ${data.title}">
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
                    ${when(
                      runs(),
                      html`
                        <button aria-pressed=${output() === 'ships' ? 'true' : 'false'} @click=${output('ships')}>
                          What ships
                        </button>
                      `,
                    )}
                  </div>
                  ${when(
                    !broken() && wanted(),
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
                <div
                  class="result"
                  style="min-height: ${data.height ?? 96}px"
                  hidden=${output() !== 'result' || broken()}
                >
                  <div class="result-place" role="group" aria-label="Result of ${data.title}" ${place}></div>
                  ${when(
                    !wanted(),
                    html`
                      <button class="button small run" @click=${wanted(true)}><i class="icon i-play"></i> Run</button>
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
                <pre
                  class="ships"
                  hidden=${output() !== 'ships'}
                  tabindex="0"
                  aria-label="The script this example ships"
                ><code>${shipped.error() ? 'The script could not be loaded.' : shipped()}</code></pre>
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
                data.kind === 'error' && broken() && data.sides.length > 1,
                html`<button class="button small primary" @click=${choose(1)}
                  >${data.apply ?? 'Apply the fix'}</button
                >`,
              )}
              ${when(
                data.kind === 'error' && !broken() && data.sides.length > 1,
                html`<button class="button small" @click=${choose(0)}>Undo the fix</button>`,
              )}
              ${when(
                data.shared,
                html`
                  <a class="open" href="/playground?example=${data.id}">
                    Open in the playground <i class="icon i-arrow"></i>
                  </a>
                `,
              )}
            </div>
          `,
        )}
      </div>
    `,
    onMount: () => {
      panes.el.replaceChildren(...code);
      // The rest of a wrapped line starts further in than the line itself does
      effect(() => {
        if (!wrapped()) return;
        for (const line of panes.el.querySelectorAll<HTMLElement>('.line'))
          line.style.setProperty('--indent', String(Math.max(0, line.textContent.search(/\S/))));
      });
      // The pane of the chosen file shows; the others stay in the page, for a reader without a script and a search
      effect(() => {
        const current = pane();
        for (const one of code) one.hidden = one !== current;
      });
      const firstState = props.content.querySelector('.example-host');
      if (firstState && place.el) place.el.append(firstState);
      if (hasResult) {
        effect(() => {
          const loaded = example();
          // What the example logs as it starts is no reason to start it again
          if (loaded) onCleanup(untrack(() => loaded.start(place.el)));
        });
        effect(() => {
          const address = framed();
          if (!address || !wanted()) return;
          const frame = document.createElement('iframe');
          frame.title = `Result of ${data.title}`;
          frame.loading = building ? 'lazy' : 'eager';
          frame.src = address;
          frame.style.height = `${data.height ?? 260}px`;
          place.el.replaceChildren(frame);
        });
      }
      const show = (event: Event) => markLines((event as CustomEvent<string>).detail);
      props.host.addEventListener('show-lines', show);
      onCleanup(() => {
        props.host.removeEventListener('show-lines', show);
      });
    },
  };
});

/** Opens the playground with an example: the way there for a part that is no link */
export const openInPlayground = (id: string): void => navigate(`/playground?example=${id}`);

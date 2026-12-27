import { css, defineComponent, effect, html, onCleanup, ref, repeat, signal } from 'thane';

const moves = {
  ready: { Record: 'recording' },
  recording: { Pause: 'paused', Stop: 'recorded' },
  paused: { Resume: 'recording', Stop: 'recorded' },
  recorded: { Save: 'saved', Discard: 'ready' },
  saved: { 'New memo': 'ready' },
} as const;

type State = keyof typeof moves;

export const Memo = defineComponent(() => {
  const state = signal<State>('ready');
  const seconds = signal(0);
  const controls = ref<HTMLParagraphElement>();
  const allowed = () => Object.entries(moves[state()]).map(([name, to]) => ({ name, to: to as State }));

  const go = (to: State) => {
    state(to);
    if (to === 'ready') seconds(0);
    controls.el.querySelector('button')?.focus();
  };

  effect(() => {
    if (state() !== 'recording') return;
    const timer = setInterval(() => seconds(seconds() + 1), 1000);
    onCleanup(() => clearInterval(timer));
  });

  return {
    template: html`
      <p role="status">Memo ${state()}</p>
      <p><time>0:${String(seconds()).padStart(2, '0')}</time></p>
      <p class="controls" ${controls}>
        ${repeat(allowed(), (move) => html`<button @click=${go(move.to)}>${move.name}</button>`, { key: 'name' })}
      </p>
    `,
    styles: css`
      time {
        font-size: 2rem;
        font-variant-numeric: tabular-nums;
      }
      .controls {
        display: flex;
        gap: 8px;
      }
    `,
  };
});

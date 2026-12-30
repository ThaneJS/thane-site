import { computed, css, defineComponent, effect, html, onCleanup, ref, signal, when } from 'thane';

const Clock = defineComponent<{ seconds: number }>(({ props }) => html`<output>${props.seconds} s</output>`);

export const TeaTimer = defineComponent(() => {
  const left = signal(180);
  const running = signal(false);
  const done = computed(() => left() === 0);
  const start = ref<HTMLButtonElement>();

  effect(() => {
    if (!running() || done()) return;
    const timer = setInterval(() => left(left() - 1), 1000);
    onCleanup(() => clearInterval(timer)); // before the next run, and when the component goes
  });

  return {
    template: html`
      <p class="time" class:done=${done()}>${when(done(), html`Take the leaves out`, Clock({ seconds: left() }))}</p>
      <button ${start} @click=${running(!running())}>${running() ? 'Pause' : 'Start'}</button>
      <button class="quiet" @click=${left(3)}>Three seconds to go</button>
    `,
    styles: css`
      :host {
        display: block;
      }
      .done {
        color: var(--good);
      }
    `,
    onMount: () => console.log(`Mounted, with a button that is ${start.el.offsetWidth} px wide`),
  };
});

import { batch, computed, defineComponent, effect, html, signal, untrack } from 'thane';

export const Journey = defineComponent(() => {
  const from = signal('Leeds');
  const to = signal('York');
  const journey = computed(() => `${from()} to ${to()}`);
  const lookups = signal<string[]>([]);

  effect(() => {
    const next = journey();
    lookups([...untrack(() => lookups()), next]);
  });

  const swapOneByOne = () => {
    const before = from();
    from(to());
    to(before);
  };
  const swap = () => batch(swapOneByOne);

  return html`
    <p>From <b>${from()}</b> to <b>${to()}</b></p>
    <button @click=${swap}>Swap in a batch</button> <button class="quiet" @click=${swapOneByOne}>Swap without</button>
    <p>Looked up: ${lookups().join(', ')}</p>
  `;
});

import { batch, defineComponent, effect, html, ref, signal } from 'thane';

export const Booking = defineComponent(() => {
  const from = signal(3);
  const to = signal(5);
  const log = ref<HTMLUListElement>();

  const move = () => {
    const days = from() === 3 ? 7 : -7;
    from(from() + days);
    to(to() + days);
  };

  return {
    template: html`
      <p><b>Booked: ${from()} to ${to()} June</b></p>
      <button @click=${move}>Move it with two writes</button>
      <button class="quiet" @click=${batch(move)}>Move it in a batch</button>
      <p>The effect saw:</p>
      <ul ${log}></ul>
    `,
    onMount: () => {
      effect(() => {
        const line = document.createElement('li');
        line.textContent = `${from()} to ${to()} June`;
        log.el.append(line);
      });
    },
  };
});

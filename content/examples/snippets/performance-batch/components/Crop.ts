import { batch, defineComponent, effect, html, ref, signal } from 'thane';

export const Crop = defineComponent(() => {
  const width = signal(640);
  const height = signal(480);
  const note = ref();

  const turn = () => {
    const before = width();
    width(height());
    height(before);
  };

  return {
    template: html`
      <p>The picture is ${width()} by ${height()}. <span ${note}></span></p>
      <button @click=${turn}>Turn it</button> <button @click=${() => batch(turn)}>Turn it in a batch</button>
    `,
    onMount: () => {
      let times = 0;
      effect(() => {
        note.el.textContent = `Drawn ${++times} times, the last at ${width()} by ${height()}.`;
      });
    },
  };
});

import { defineComponent, effect, html, onCleanup, signal } from 'thane';

export const Slideshow = defineComponent(() => {
  const seconds = signal('3');
  const slide = signal(1);

  effect(() => {
    const id = setInterval(() => slide((slide() % 5) + 1), Number(seconds()) * 1000);
    onCleanup(() => clearInterval(id));
  });

  return html`
    <p>Slide ${slide()} of 5</p>
    <label>Seconds for each <input type="number" min="1" max="9" bind:value=${seconds} /></label>
  `;
});

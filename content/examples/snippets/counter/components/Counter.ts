import { computed, defineComponent, html, signal, when } from 'thane';

export const Counter = defineComponent(() => {
  const count = signal(0);
  const doubled = computed(() => count() * 2);

  return html`
    <button @click=${count(count() + 1)}>Clicked ${count()} times</button>
    <p>Twice that is ${doubled()}.</p>
    ${when(count() >= 5, html`<p>That is a lot of clicks.</p>`)}
  `;
});

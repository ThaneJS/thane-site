import { defineComponent, html, signal, when } from 'thane';

export const Wrapping = defineComponent(() => {
  const wrapped = signal(false);
  const paper = signal('blue');

  return html`
    <label><input type="checkbox" bind:checked=${wrapped} /> Wrap it as a present</label>
    ${when(
      wrapped(),
      html`
        <p>
          <button @click=${paper(paper() === 'blue' ? 'green' : 'blue')}>Another paper</button>
          Wrapped in ${paper()} paper.
        </p>
      `,
      html`<p>In a plain box.</p>`,
    )}
  `;
});

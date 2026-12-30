import { defineComponent, html, signal } from 'thane';

export const Flavours = defineComponent(() => {
  const flavours = signal(['Pistachio', 'Lemon', 'Hazelnut']);

  return html`
    <ul>
      ${flavours().map((flavour) => html`<li>${flavour}</li>`)}
    </ul>
  `;
});

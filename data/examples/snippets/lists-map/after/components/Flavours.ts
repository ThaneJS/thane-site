import { defineComponent, html, repeat, signal } from 'thane';

export const Flavours = defineComponent(() => {
  const flavours = signal(['Pistachio', 'Lemon', 'Hazelnut']);

  return html`
    <ul>
      ${repeat(flavours(), (flavour) => html`<li>${flavour}</li>`, { key: (flavour) => flavour })}
    </ul>
  `;
});

import { defineComponent, html, signal, when } from 'thane';

export const Menu = defineComponent(() => {
  const open = signal(false);

  return html`
    <button @click=${open(!open())}>Menu</button>
    ${when(open(), html`<p>Soup, bread, tea</p>`)}
  `;
});

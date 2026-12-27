import { defineComponent, html, signal } from 'thane';
import { ShopFooter } from './shop-footer.component.js';
import { TeaCard } from './tea-card.component.js';

export const App = defineComponent(() => {
  const search = signal('');
  return html`
    <h1>Kettle Lane</h1>
    <p>Loose-leaf tea, packed on the day we send it.</p>
    ${TeaCard()}
    <p>
      <label for="search">Find a tea</label>
      <input id="search" bind:value=${search} @keydown.esc=${search('')} />
    </p>
    <p>You are looking for: ${search()}</p>
    ${ShopFooter()}
  `;
});

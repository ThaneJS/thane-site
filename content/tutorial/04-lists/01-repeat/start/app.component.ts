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
    <ul>
      <li>Assam, £8.50</li>
      <li>Sencha, £11.50</li>
      <li>Keemun, £14.00</li>
    </ul>
    ${ShopFooter()}
  `;
});

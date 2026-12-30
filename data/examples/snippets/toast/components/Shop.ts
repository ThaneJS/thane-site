import { defineComponent, html, repeat, signal } from 'thane';
import { Toaster } from './Toaster.js';
import { showToast } from '../stores/Toasts.js';

const teas = ['Assam', 'Sencha', 'Rooibos'];

export const Shop = defineComponent(() => {
  const basket = signal<string[]>([]);
  const add = (tea: string) => {
    basket([...basket(), tea]);
    showToast(`${tea} is in the basket`, () => basket(basket().toSpliced(basket().lastIndexOf(tea), 1)));
  };

  return html`
    <h1>Teas</h1>
    <p>In the basket: ${basket().length}</p>
    <ul>
      ${repeat(
        teas,
        (tea) => html` <li>${tea} <button class="quiet" aria-label="Add ${tea}" @click=${add(tea)}>Add</button></li> `,
        { key: (tea) => tea },
      )}
    </ul>
    ${Toaster()}
  `;
});

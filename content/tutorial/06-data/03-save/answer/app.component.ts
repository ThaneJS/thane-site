import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { count, lines, order, receipt } from './basket.store.js';
import { Message } from './message.component.js';
import { ShopFooter } from './shop-footer.component.js';
import { TeaCard } from './tea-card.component.js';
import { teas } from './teas.store.js';

export const App = defineComponent(() => {
  const search = signal('');
  const cheapestFirst = signal(false);
  const found = computed(() =>
    (teas() ?? []).filter((tea) => tea.name.toLowerCase().includes(search().trim().toLowerCase())),
  );
  const shown = computed(() => (cheapestFirst() ? found().toSorted((a, b) => a.price - b.price) : found()));
  return html`
    <h1>Kettle Lane</h1>
    <p>Loose-leaf tea, packed on the day we send it.</p>
    ${when(receipt(), (number) => html`<p role="status">Thank you. Order ${number} is on its way.</p>`)}
    ${when(
      count() === 0,
      Message({ title: 'Your basket is empty', body: html`<p>Add a tea, and it shows up here.</p>` }),
      Message({
        title: 'Your basket',
        body: html`
          <ul>
            ${repeat(lines(), (line) => html`<li>${line.packets} × ${line.id}</li>`, { key: 'id' })}
          </ul>
          <button disabled=${order.pending()} @click=${order()}>Place the order</button>
          <button class="quiet" @click=${lines([])}>Empty it</button>
          ${when(order.error(), (error) => html`<p role="alert">${error.message}</p>`)}
        `,
      }),
    )}
    <p>
      <label for="search">Find a tea</label>
      <input id="search" bind:value=${search} @keydown.esc=${search('')} />
      <button @click=${cheapestFirst(!cheapestFirst())}>
        ${cheapestFirst() ? 'Our own order' : 'Cheapest first'}
      </button>
    </p>
    ${when(
      teas,
      html`
        <ul>
          ${repeat(shown(), (tea) => html`<li>${TeaCard({ tea })}</li>`, {
            key: 'id',
            empty: html`<li>We have no tea of that name.</li>`,
          })}
        </ul>
      `,
      {
        loading: html`<p>Fetching the teas…</p>`,
        failed: Message({
          title: 'The teas did not load',
          body: html`
            <p role="alert">${teas.error()?.message}</p>
            <button @click=${teas.reload()}>Try again</button>
          `,
        }),
      },
    )}
    ${ShopFooter()}
  `;
});

import { defineComponent, html, repeat, signal } from 'thane';
import { announce, Announcer } from './announcer.js';

export const BrewOrder = defineComponent(() => {
  const teas = signal(['Assam', 'Sencha', 'Rooibos']);

  const move = (tea: string, by: number, pressed: EventTarget | null) => {
    const order = teas().filter((one) => one !== tea);
    const place = Math.max(0, Math.min(teas().indexOf(tea) + by, order.length));
    teas(order.toSpliced(place, 0, tea));
    (pressed as HTMLElement).focus(); // a row that is moved in the page loses the focus
    announce(`${tea} is number ${place + 1} of ${teas().length}`);
  };

  return html`
    <h2>Order to brew in</h2>
    <ol>
      ${repeat(
        teas(),
        (tea) => html`
          <li>
            ${tea}
            <button class="quiet" aria-label="Move ${tea} up" @click=${(e) => move(tea, -1, e.target)}>↑</button>
            <button class="quiet" aria-label="Move ${tea} down" @click=${(e) => move(tea, 1, e.target)}>↓</button>
          </li>
        `,
        { key: (tea) => tea },
      )}
    </ol>
    ${Announcer()}
  `;
});

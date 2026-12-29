import { defineComponent, html, signal } from 'thane';

const tea = { name: 'Assam', origin: 'India', price: 850 };

export const TeaCard = defineComponent(() => {
  const packets = signal(1);
  return html`
    <article>
      <h2>${tea.name}</h2>
      <p>${tea.origin}, £${(tea.price / 100).toFixed(2)} a packet</p>
      <p>Packets: ${packets()}</p>
      <button @click=${packets(packets() + 1)}>One more</button>
      <button class="quiet" @click=${packets(1)}>Back to one</button>
    </article>
  `;
});

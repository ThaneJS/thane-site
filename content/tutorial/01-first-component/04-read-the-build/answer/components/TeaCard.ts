import { defineComponent, html } from 'thane';

const tea = { name: 'Assam', origin: 'India', price: 850 };

export const TeaCard = defineComponent(
  () => html`
    <article>
      <h2>${tea.name}</h2>
      <p>${tea.origin}, £${(tea.price / 100).toFixed(2)} a packet</p>
    </article>
  `,
);

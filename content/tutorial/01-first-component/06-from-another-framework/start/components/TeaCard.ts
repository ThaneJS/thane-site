import { defineComponent, html } from 'thane';

const tea = { id: 'sencha', name: 'Sencha', origin: 'Japan', price: 1150 };

export const TeaCard = defineComponent(
  () => html`
    <article id="{tea.id}" className="card">
      <h2>{tea.name}</h2>
      <p>${tea.origin}, £${(tea.price / 100).toFixed(2)} a packet</p>
    </article>
  `,
);

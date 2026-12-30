import { defineComponent, html } from 'thane';

const tea = { name: 'Assam', origin: 'India', price: 850 };

export const App = defineComponent(
  () => html`
    <h1>Kettle Lane</h1>
    <p>Loose-leaf tea, packed on the day we send it.</p>
    <article>
      <h2>${tea.name}</h2>
      <p>${tea.origin}, £${(tea.price / 100).toFixed(2)} a packet</p>
    </article>
  `,
);

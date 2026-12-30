import { defineComponent, html, repeat } from 'thane';
import { teas } from '../stores/Teas.js';

const countries = [...new Set(teas.map((tea) => tea.origin))].sort();

export const App = defineComponent(
  () => html`
    <h1>The catalogue</h1>
    ${repeat(
      countries,
      (country) => html`
        <section>
          <h2>${country}</h2>
          <ul>
            ${repeat(
              teas.filter((tea) => tea.origin === country),
              (tea) => html`<li>${tea.name}</li>`,
              { key: 'id' },
            )}
          </ul>
        </section>
      `,
    )}
  `,
);

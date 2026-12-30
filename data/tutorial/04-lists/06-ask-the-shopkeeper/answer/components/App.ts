import { defineComponent, html, repeat, signal, when } from 'thane';
import { teas, type Tea } from '../stores/Teas.js';

export const App = defineComponent(() => {
  const chosen = signal<Tea | undefined>(undefined);
  const choose = (tea: Tea) => chosen(chosen() === tea ? undefined : tea);
  return html`
    <h1>Ask the shopkeeper</h1>
    <ul>
      ${repeat(
        teas,
        (tea) => html`
          <li>
            <button class:quiet=${chosen() !== tea} aria-pressed=${chosen() === tea} @click=${choose(tea)}>
              ${tea.name}
            </button>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    ${when(
      chosen(),
      (tea) => html`
        <h2>${tea.name}</h2>
        <p>${tea.about}</p>
      `,
      html`<p>Press a tea to hear about it.</p>`,
    )}
  `;
});

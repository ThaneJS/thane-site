import { defineComponent, html, repeat, signal } from 'thane';

export const WaitingList = defineComponent(() => {
  const parties = signal(['Ines, 2 people', 'Tomasz, 4 people']);

  return html`
    <ul>
      ${repeat(parties(), (party) => html`<li>${party}</li>`, {
        key: (party) => party,
        empty: html`<li>Nobody is waiting for a table</li>`,
      })}
    </ul>
    <button @click=${parties(parties().slice(1))}>Seat the first party</button>
  `;
});

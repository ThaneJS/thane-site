import { defineComponent, html, linked, signal } from 'thane';

const defaults: Record<string, number> = { Assam: 4, Sencha: 2, Rooibos: 6 };

export const Steeping = defineComponent(() => {
  const tea = signal('Assam');
  const minutes = linked(() => defaults[tea()] ?? 3);

  return html`
    <label for="tea">Tea</label>
    <select id="tea" bind:value=${tea}>
      <option>Assam</option>
      <option>Sencha</option>
      <option>Rooibos</option>
    </select>
    <p>${minutes()} minutes</p>
    <button @click=${minutes(minutes() + 1)}>A minute longer</button>
  `;
});

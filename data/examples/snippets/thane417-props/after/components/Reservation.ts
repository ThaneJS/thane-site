import { defineComponent, html, signal } from 'thane';

export const TableCard = defineComponent<{ guest: string }>(
  ({ props }) => html`<p>Table 4 is laid for <b>${props.guest || 'nobody yet'}</b></p>`,
);

export const Reservation = defineComponent(() => {
  const name = signal('Ines');

  return html`
    <label for="name">Name</label>
    <input id="name" bind:value=${name} />
    ${TableCard({ guest: name() })}
  `;
});

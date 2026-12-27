import { defineComponent, html, repeat, signal } from 'thane';

export const GuestList = defineComponent(() => {
  const guests = signal([
    { id: 1, name: 'Ana' },
    { id: 2, name: 'Ben' },
    { id: 3, name: 'Chidi' },
  ]);

  return html`
    <ul>
      ${repeat(guests(), (guest) => html`<li>${guest.name} <input aria-label="Note for ${guest.name}" /></li>`, {
        key: 'id',
      })}
    </ul>
    <button @click=${guests(guests().slice(1))}>The first guest leaves</button>
  `;
});

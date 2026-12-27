import { defineComponent, html, repeat, signal } from 'thane';

export const Seating = defineComponent(() => {
  const guests = signal([
    { id: 'am', name: 'Amara' },
    { id: 'jo', name: 'Jonas' },
    { id: 'me', name: 'Mei' },
  ]);

  return html`
    <p><button @click=${guests([...guests()].reverse())}>Turn the list round</button></p>
    <ul>
      ${repeat(
        guests(),
        (guest) =>
          html`<li
            ><label>${guest.name} <input placeholder="Note" /></label
          ></li>`,
        {
          key: 'id',
        },
      )}
    </ul>
  `;
});

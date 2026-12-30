import { defineComponent, html, repeat, signal } from 'thane';

type Guest = { id: number; name: string; coming: boolean };

export const GuestList = defineComponent(() => {
  const guests = signal<Guest[]>([
    { id: 1, name: 'Amara', coming: true },
    { id: 2, name: 'Jonas', coming: false },
  ]);
  const name = signal('');

  const invite = () => {
    if (name().trim() === '') return;
    guests([...guests(), { id: Date.now(), name: name().trim(), coming: false }]);
    name('');
  };
  const answer = (id: number) =>
    guests(guests().map((guest) => (guest.id === id ? { ...guest, coming: !guest.coming } : guest)));
  const remove = (id: number) => guests(guests().filter((guest) => guest.id !== id));

  return html`
    <form @submit.prevent=${invite}>
      <label>Name <input bind:value=${name} /></label> <button>Invite</button>
    </form>
    <ul>
      ${repeat(
        guests(),
        (guest) => html`
          <li>
            <label><input type="checkbox" checked=${guest.coming} @change=${answer(guest.id)} /> ${guest.name}</label>
            <button class="quiet" @click=${remove(guest.id)}>Remove</button>
          </li>
        `,
        { key: 'id' },
      )}
    </ul>
    <p>${guests().filter((guest) => guest.coming).length} of ${guests().length} are coming.</p>
  `;
});

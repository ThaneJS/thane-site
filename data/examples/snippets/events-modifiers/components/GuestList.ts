import { defineComponent, html, repeat, signal } from 'thane';

export const GuestList = defineComponent(() => {
  const guests = signal(['Amara', 'Jonas']);
  const name = signal('');

  const add = () => {
    if (name().trim() === '') return;
    guests([...guests(), name().trim()]);
    name('');
  };

  return html`
    <form @submit.prevent=${add}>
      <label for="guest">Guest</label>
      <input id="guest" bind:value=${name} @keydown.esc=${name('')} /> <button>Add</button>
    </form>
    <p>Enter adds the guest, and Escape empties the field.</p>
    <ul>
      ${repeat(guests(), (guest) => html`<li>${guest}</li>`)}
    </ul>
  `;
});

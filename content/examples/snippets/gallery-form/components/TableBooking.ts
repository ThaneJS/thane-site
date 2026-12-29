import { defineComponent, html, signal, when } from 'thane';

export const TableBooking = defineComponent(() => {
  const name = signal('');
  const people = signal('2');
  const outside = signal(false);
  const booked = signal(false);

  return html`
    <form @submit.prevent=${booked(true)} @input=${booked(false)}>
      <p
        ><label>Name <input required autocomplete="name" bind:value=${name} /></label
      ></p>
      <p>
        <label>
          People
          <select bind:value=${people}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="4">4</option>
          </select>
        </label>
      </p>
      <p
        ><label><input type="checkbox" bind:checked=${outside} /> A table outside</label></p
      >
      <button>Book</button>
    </form>
    <p>${name() || 'Somebody'}: a table for ${people()}, ${outside() ? 'outside' : 'inside'}.</p>
    <div role="status">${when(booked(), html`<p>It is booked.</p>`)}</div>
  `;
});

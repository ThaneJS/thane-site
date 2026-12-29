import { defineComponent, html, signal } from 'thane';

export const DeliveryNote = defineComponent(() => {
  const name = signal('Ines Carvalho');
  const day = signal('Thursday');
  const outside = signal(false);
  const note = signal('');

  return html`
    <p><label for="name">Name</label> <input id="name" bind:value=${name} /></p>
    <p>
      <label for="day">Day</label>
      <select id="day" bind:value=${day}>
        <option>Wednesday</option>
        <option>Thursday</option>
        <option>Friday</option>
      </select>
    </p>
    <p><label for="note">Note</label> <textarea id="note" rows="2" bind:value=${note}></textarea></p>
    <label><input type="checkbox" bind:checked=${outside} /> Leave it outside</label>
    <p>${day()}, for ${name()}, ${outside() ? 'outside the door' : 'to a person'}. ${note()}</p>
  `;
});

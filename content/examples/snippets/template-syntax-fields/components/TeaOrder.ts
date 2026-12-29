import { defineComponent, html, signal } from 'thane';

export const TeaOrder = defineComponent(() => {
  const name = signal('Grace');
  const tea = signal('assam');
  const gift = signal(false);
  const size = signal('100 g');

  return html`
    <form @submit.prevent=${() => console.log(`Ordered ${size()} of ${tea()}`)}>
      <label for="name">Name</label> <input id="name" bind:value=${name} />
      <label for="tea">Tea</label>
      <select id="tea" bind:value=${tea}>
        <option value="assam">Assam</option>
        <option value="sencha">Sencha</option>
      </select>
      <p>
        <label><input type="radio" name="size" checked=${size() === '100 g'} @change=${size('100 g')} /> 100 g</label>
        <label><input type="radio" name="size" checked=${size() === '250 g'} @change=${size('250 g')} /> 250 g</label>
        <label><input type="checkbox" bind:checked=${gift} /> Gift wrap</label>
      </p>
      <button disabled=${name().trim() === ''}>Order</button>
    </form>
    <p>${size()} of ${tea()} for ${name()}${gift() ? ', in gift wrap' : ''}.</p>
  `;
});

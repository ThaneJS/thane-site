import { batch, defineComponent, effect, html, signal } from 'thane';

export const RoomSearch = defineComponent(() => {
  const city = signal('Porto');
  const nights = signal('3');
  const balcony = signal(true);

  effect(() => console.log(`Search: ${city() || 'any city'}, nights: ${nights()}, balcony: ${balcony()}`));

  const clear = () =>
    batch(() => {
      city('');
      nights('1');
      balcony(false);
    });

  return html`
    <p><label for="city">City</label> <input id="city" bind:value=${city} /></p>
    <p>
      <label for="nights">Nights</label> <input id="nights" type="number" min="1" bind:value=${nights} />
      <label><input type="checkbox" bind:checked=${balcony} /> Balcony</label>
    </p>
    <button @click=${clear}>Clear</button>
  `;
});

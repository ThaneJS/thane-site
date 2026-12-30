import { computed, defineComponent, html, linked, repeat, signal } from 'thane';

const ways: Record<string, string[]> = {
  Norway: ['Post box', 'Home delivery', 'Collect in Oslo'],
  Iceland: ['Post office', 'Home delivery'],
};

export const Delivery = defineComponent(() => {
  const country = signal('Norway');
  const options = computed(() => ways[country()] ?? []);
  const chosen = linked(() => options()[0] ?? '');

  return html`
    <label for="country">Country</label>
    <select id="country" bind:value=${country}>
      <option>Norway</option>
      <option>Iceland</option>
    </select>
    <fieldset>
      <legend>Delivery</legend>
      ${repeat(
        options(),
        (way) => html`
          <label><input type="radio" name="way" checked=${chosen() === way} @change=${chosen(way)} /> ${way}</label>
        `,
        { key: (way) => way },
      )}
    </fieldset>
    <p>${chosen()}, to ${country()}</p>
  `;
});

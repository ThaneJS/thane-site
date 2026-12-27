import { computed, defineComponent, html, signal } from 'thane';

export const Catering = defineComponent(() => {
  const guests = signal(40);
  const price = signal(18.5);
  const total = computed(() => (guests() * price()).toFixed(2));

  // An empty number field gives NaN: keep the number that was there
  const set = (write: (value: number) => void, value: number) => {
    if (!Number.isNaN(value)) write(value);
  };

  return html`
    <p>
      <label for="guests">Guests</label>
      <input
        id="guests"
        type="range"
        min="10"
        max="120"
        value=${guests()}
        @input=${(e) => guests(e.currentTarget.valueAsNumber)}
      />
      ${guests()}
    </p>
    <p>
      <label for="price">Price a head, €</label>
      <input
        id="price"
        type="number"
        min="0"
        step="0.5"
        value=${price()}
        @input=${(e) => set(price, e.currentTarget.valueAsNumber)}
      />
    </p>
    <p>That comes to €${total()}.</p>
  `;
});

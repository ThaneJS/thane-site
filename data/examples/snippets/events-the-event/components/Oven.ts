import { computed, defineComponent, html, signal } from 'thane';

export const Oven = defineComponent(() => {
  const celsius = signal(180);
  const fahrenheit = computed(() => Math.round((celsius() * 9) / 5 + 32));
  const lastKey = signal('none yet');

  return html`
    <label for="heat">Oven temperature</label>
    <input
      id="heat"
      type="range"
      min="80"
      max="260"
      step="5"
      value=${celsius()}
      @input=${(e) => celsius(e.currentTarget.valueAsNumber)}
      @keydown=${(e) => lastKey(e.key)}
    />
    <p>${celsius()} °C is ${fahrenheit()} °F.</p>
    <p>Last key on the slider: ${lastKey()}</p>
  `;
});

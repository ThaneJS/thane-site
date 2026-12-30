import { computed, defineComponent, html, signal } from 'thane';
import { readSensor } from '../services/Api.js';

export const PoolTemperature = defineComponent(() => {
  const fahrenheit = signal(false);

  const readPool = async () => {
    const celsius = await readSensor();
    return fahrenheit() ? `${celsius * 1.8 + 32} °F` : `${celsius} °C`;
  };
  const temperature = computed(readPool);

  return html`
    <label><input type="checkbox" bind:checked=${fahrenheit} /> In Fahrenheit</label>
    <p>The pool is at ${temperature.error()?.message ?? temperature() ?? '…'}</p>
  `;
});

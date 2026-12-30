import { computed, defineComponent, html, signal } from 'thane';
import { loadForecast } from '../services/Api.js';

export const TownWeather = defineComponent(() => {
  const town = signal('Leeds');
  const forecast = computed(async () => loadForecast(town()));

  return html`
    <p>${forecast.error()?.message ?? forecast() ?? 'Loading…'}</p>
    <button @click=${town('Porto')}>Porto</button> <button @click=${town('Bergen')}>Bergen</button>
  `;
});

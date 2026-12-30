import { defineComponent, effect, html, signal } from 'thane';
import { loadForecast } from '../services/Api.js';

export const TownWeather = defineComponent(() => {
  const town = signal('Leeds');
  const forecast = signal('');

  effect(() => {
    void loadForecast(town()).then((found) => forecast(found));
  });

  return html`
    <p>${forecast()}</p>
    <button @click=${town('Porto')}>Porto</button> <button @click=${town('Bergen')}>Bergen</button>
  `;
});

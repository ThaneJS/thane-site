import { computed, defineComponent, html, signal, when } from 'thane';
import { forecastFor } from '../services/Api.js';

export const Weather = defineComponent(() => {
  const town = signal('Whitby');
  const forecast = computed(async (signal) => forecastFor(town(), signal));

  return html`
    <button class="quiet" @click=${town('Whitby')}>Whitby</button>
    <button class="quiet" @click=${town('Atlantis')}>Atlantis</button>
    ${when(forecast, (day) => html`<p>${day.town}: ${day.degrees} °C, ${day.sky}</p>`, {
      loading: html`<p>Asking the weather station</p>`,
      failed: html`<p role="alert">${forecast.error()?.message}</p>`,
    })}
  `;
});

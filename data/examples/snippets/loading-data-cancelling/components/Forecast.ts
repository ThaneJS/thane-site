import { computed, defineComponent, html, repeat, signal, when } from 'thane';
import { loadForecast, log } from '../services/Api.js';

export const Forecast = defineComponent(() => {
  const city = signal('Porto');
  const forecast = computed(async (signal) => {
    const name = city();
    return { name, text: await loadForecast(name, signal) };
  });

  return html`
    <p>
      <button @click=${city('Lisbon')}>Lisbon, slow</button> <button @click=${city('Porto')}>Porto, quick</button>
    </p>
    ${when(forecast, (f) => html`<p>${f.name}: ${f.text} ${forecast.loading() ? `(asking for ${city()})` : ''}</p>`, {
      loading: html`<p>Asking for ${city()}</p>`,
      failed: html`<p role="alert">${forecast.error()?.message}</p>`,
    })}
    <h3>At the server</h3>
    <ol>
      ${repeat(log(), (line) => html`<li>${line}</li>`)}
    </ol>
  `;
});

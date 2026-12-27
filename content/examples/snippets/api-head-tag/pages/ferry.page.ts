import { defineComponent, html } from 'thane';

export const TimesPage = defineComponent(
  () => html`<h1>Ferry times</h1><p>On the hour, until ten. <a href="/weather">Weather</a>, in English only</p>`,
);
export const WeatherPage = defineComponent(
  () => html`<h1>Weather</h1><p>Force four, and the ferry is running. <a href="/">Times</a></p>`,
);
export const NotFound = defineComponent(() => html`<p>There is no such page.</p>`);

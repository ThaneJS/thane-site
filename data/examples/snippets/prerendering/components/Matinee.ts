import { computed, defineComponent, html, when } from 'thane';
import { loadSeats } from '../services/Api.js';

export const Matinee = defineComponent(() => {
  const seats = computed(async (signal) => loadSeats(signal));
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return html`
    <h2>Playtime, a matinee for all ages</h2>
    <p>Every Sunday at 14:00, with subtitles.</p>
    ${when(seats, (left) => html`<p>${left} seats left for this Sunday.</p>`, {
      loading: html`<p>Counting the seats</p>`,
      failed: html`<p role="alert">${seats.error()?.message}</p>`,
    })}
    <p>Today is ${today}.</p>
  `;
});

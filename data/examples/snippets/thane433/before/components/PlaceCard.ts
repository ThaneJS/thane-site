import { defineComponent, html, signal } from 'thane';

export const PlaceCard = defineComponent(() => {
  const guest = signal('Tomasz');

  return html`
    <label for="guest">Guest</label>
    <input id="guest" bind:value=${guest} />
    <p>This seat is kept for {{ guest() }}.</p>
  `;
});

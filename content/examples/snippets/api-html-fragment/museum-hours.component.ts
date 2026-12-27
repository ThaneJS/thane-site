import { defineComponent, html, signal } from 'thane';

export const MuseumHours = defineComponent(() => {
  const late = signal(false);
  const hours = html`<strong>${late() ? '10:00 to 21:00' : '10:00 to 17:00'}</strong>`;

  return html`
    <h3>Museum of the Sea</h3>
    <p>Open today ${hours}</p>
    <p>
      <label><input type="checkbox" bind:checked=${late} /> It is Thursday</label>
    </p>
    <p>The café is open ${hours} as well.</p>
  `;
});

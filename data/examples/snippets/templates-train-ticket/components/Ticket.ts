import { defineComponent, html, signal } from 'thane';

export const Ticket = defineComponent(() => {
  const passenger = signal('Noor Haddad');
  const first = signal(false);

  return html`
    <h2>York to Edinburgh</h2>
    <label>Passenger <input bind:value=${passenger} maxlength="40" /></label>
    <button aria-pressed=${first()} @click=${first(!first())}>First class</button>
    <p>${passenger() || 'Nobody yet'}, ${first() ? 'coach A, seat 4' : 'coach F, seat 61'}, £${first() ? 78 : 42}</p>
    <p><a href="mailto:?subject=Ticket%20for%20${encodeURIComponent(passenger())}">Send it by email</a></p>
  `;
});

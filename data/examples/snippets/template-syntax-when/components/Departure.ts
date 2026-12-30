import { defineComponent, html, signal, when } from 'thane';

export const Departure = defineComponent(() => {
  const platform = signal<{ number: number; side: string } | null>(null);
  const minutes = signal(12);

  return html`
    <h3>10:42 to Bristol</h3>
    ${when(
      platform(),
      (found) => html`<p>Platform <b>${found.number}</b>, on the ${found.side}</p>`,
      html`<p>The platform is not known yet</p>`,
    )}
    ${when(
      minutes() > 5,
      html`<p>Leaves in ${minutes()} minutes</p>`,
      when(minutes() > 0, html`<p><b>Boarding</b></p>`, html`<p role="alert">Departed</p>`),
    )}
    <button @click=${minutes(Math.max(0, minutes() - 4))}>Four minutes later</button>
    <button class="quiet" @click=${platform({ number: 4, side: 'left' })}>Announce the platform</button>
  `;
});

import { css, defineComponent, html, signal, when, type Fragment } from 'thane';

type CardProps = { title: string; body: Fragment; actions?: Fragment };

export const Card = defineComponent<CardProps>(({ props }) => ({
  template: html`
    <section aria-label=${props.title}>
      <h2>${props.title}</h2>
      ${props.body} ${when(props.actions, html`<footer>${props.actions}</footer>`)}
    </section>
  `,
  styles: css`
    section {
      padding: 16px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--panel);
    }
    footer {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }
  `,
}));

export const Bookings = defineComponent(() => {
  const nights = signal(2);

  return html`
    ${Card({
      title: 'Harbour room',
      body: html`
        <p>${nights()} nights from Friday, breakfast included.</p>
        <p><strong>€${nights() * 95}</strong></p>
      `,
      actions: html`
        <button @click=${nights(nights() + 1)}>Add a night</button>
        <button class="quiet" @click=${nights(1)} disabled=${nights() === 1}>One night only</button>
      `,
    })}
  `;
});

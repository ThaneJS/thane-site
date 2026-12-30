import { css, defineComponent, html, signal, type Fragment } from 'thane';

const Panel = defineComponent<{ title: string; body: Fragment; footer?: Fragment }>(({ props }) => ({
  template: html`
    <section>
      <h3>${props.title}</h3>
      ${props.body}
      <footer>${props.footer}</footer>
    </section>
  `,
  styles: css`
    section {
      padding: 16px;
      border: 1px solid var(--line);
      border-radius: 6px;
    }
    footer {
      color: var(--quiet);
    }
  `,
}));

export const RoomPanel = defineComponent(() => {
  const nights = signal(2);

  return html`
    ${Panel({
      title: 'Room with a view of the harbour',
      body: html`<p>${nights()} nights <button @click=${nights(nights() + 1)}>Stay longer</button></p>`,
      footer: html`€${nights() * 95} in all`,
    })}
  `;
});

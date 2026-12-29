import { defineComponent, html, signal } from 'thane';

const Platform = defineComponent<{ number: number }>(({ props }) => html`<p>Platform ${props.number}</p>`);

export const Departure = defineComponent(() => {
  const platform = signal(4);
  return html`
    ${Platform({ number: platform() })}
    <button @click=${platform(platform() + 1)}>Change platform</button>
  `;
});

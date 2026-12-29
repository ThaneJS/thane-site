import { defineComponent, html, signal, when } from 'thane';

export const PlatformNotice = defineComponent<{ platform: number; train: string }>(({ props }) => {
  const read = signal(false);

  return html`
    <h1>Platform ${props.platform}</h1>
    <p>Stand back for ${props.train}.</p>
    ${when(!read(), html`<button @click=${read(true)}>I have read this</button>`, html`<p>Thank you.</p>`)}
  `;
});

import { defineComponent, html, signal, when } from 'thane';

export const TeaTimer = defineComponent(() => {
  const minutes = signal(3);

  return html`
    <p>The sencha has been in the pot for ${minutes()} minutes.</p>
    ${when(minutes() > 3, html`<p role="alert">Take the leaves out, it turns bitter.</p>`)}
    <button @click=${minutes(minutes() + 1)}>Wait a minute</button>
  `;
});

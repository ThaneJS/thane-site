import { defineComponent, html, signal } from 'thane';

export const Journey = defineComponent(() => {
  const town = signal('Leeds');

  return html`
    <label for="town">To</label>
    <input id="town" value=${town()} @input=${(e) => town(e.currentTarget.value)} />
    <p>Trains to ${town() || 'anywhere'}</p>
  `;
});

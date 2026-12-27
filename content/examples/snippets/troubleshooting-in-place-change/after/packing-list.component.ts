import { defineComponent, html, repeat, signal } from 'thane';

export const PackingList = defineComponent(() => {
  const items = signal(['Tent']);

  return html`
    <button @click=${() => items([...items(), 'Torch'])}>Add a torch</button>
    <ul>
      ${repeat(items(), (item) => html`<li>${item}</li>`)}
    </ul>
  `;
});

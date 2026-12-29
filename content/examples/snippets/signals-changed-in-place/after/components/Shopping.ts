import { defineComponent, html, repeat, signal } from 'thane';

export const Shopping = defineComponent(() => {
  const items = signal(['Milk', 'Rye bread']);

  return html`
    <ul>
      ${repeat(items(), (item) => html`<li>${item}</li>`)}
    </ul>
    <button @click=${() => items([...items(), 'Butter'])}>Add butter</button>
  `;
});

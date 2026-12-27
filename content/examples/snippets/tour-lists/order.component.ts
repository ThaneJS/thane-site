import { defineComponent, html, repeat, signal } from 'thane';

type Line = { id: number; tea: string };

export const Order = defineComponent(() => {
  const lines = signal<Line[]>([{ id: 1, tea: 'Assam' }]);
  const add = (tea: string) => lines([...lines(), { id: Date.now(), tea }]);
  const remove = (id: number) => lines(lines().filter((line) => line.id !== id));

  return html`
    <button @click=${add('Sencha')}>Add Sencha</button> <button @click=${add('Oolong')}>Add Oolong</button>
    <ul>
      ${repeat(
        lines(),
        (line) => html`<li>${line.tea} <button class="quiet" @click=${remove(line.id)}>Remove</button></li>`,
        { key: 'id', empty: html`<li>Nothing yet.</li>` },
      )}
    </ul>
  `;
});

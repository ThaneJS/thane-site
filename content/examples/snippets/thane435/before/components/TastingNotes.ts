import { defineComponent, effect, html, signal } from 'thane';

export const TastingNotes = defineComponent(() => {
  const tea = signal('Assam');
  const tasted = signal<string[]>([]);

  effect(() => {
    tasted([...tasted(), tea()]);
  });

  return html`
    <p>Tasted so far: ${tasted().join(', ')}</p>
    <button @click=${tea('Sencha')}>Pour the Sencha</button> <button @click=${tea('Oolong')}>Pour the Oolong</button>
  `;
});

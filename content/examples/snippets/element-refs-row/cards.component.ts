import { defineComponent, html, ref, repeat } from 'thane';

const LINES = [
  { id: 1, text: 'Guten Morgen' },
  { id: 2, text: 'Bis morgen' },
];

const PhraseRow = defineComponent<{ text: string }>(({ props }) => {
  const field = ref<HTMLInputElement>();

  return html`
    <input ${field} readonly aria-label="Phrase" value=${props.text} />
    <button class="quiet" @click=${field.el.select()}>Select</button>
  `;
});

export const Phrases = defineComponent(
  () => html`
    <ul>
      ${repeat(LINES, (line) => html`<li>${PhraseRow({ text: line.text })}</li>`, { key: 'id' })}
    </ul>
  `,
);

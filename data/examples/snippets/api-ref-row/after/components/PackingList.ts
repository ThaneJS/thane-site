import { defineComponent, html, ref, repeat } from 'thane';

const things = ['Passport', 'Raincoat'];

const PackingRow = defineComponent<{ thing: string }>(({ props }) => {
  const note = ref<HTMLInputElement>();

  return html`
    <input ${note} aria-label="Note for ${props.thing}" />
    <button @click=${note.el.focus()}>${props.thing}</button>
  `;
});

export const PackingList = defineComponent(
  () => html`
    <ul>
      ${repeat(things, (thing) => html`<li>${PackingRow({ thing })}</li>`)}
    </ul>
  `,
);

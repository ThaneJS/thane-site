import { defineComponent, html, ref, repeat } from 'thane';

const things = ['Passport', 'Raincoat'];

export const PackingList = defineComponent(() => {
  const note = ref<HTMLInputElement>();

  return html`
    <ul>
      ${repeat(
        things,
        (thing) => html`
          <li>
            <input ${note} aria-label="Note for ${thing}" />
            <button @click=${note.el.focus()}>${thing}</button>
          </li>
        `,
      )}
    </ul>
  `;
});

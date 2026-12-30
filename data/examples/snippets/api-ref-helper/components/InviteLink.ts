import { defineComponent, html, ref, type Ref } from 'thane';

const selectAll = (field: Ref<HTMLInputElement>) => {
  field.el.focus();
  field.el.select();
};

export const InviteLink = defineComponent(() => {
  const link = ref<HTMLInputElement>();

  return html`
    <p>
      <label for="link">Invitation</label>
      <input id="link" ${link} readonly value="tour.example/i/7Q2" />
    </p>
    <button @click=${selectAll(link)}>Select it</button>
  `;
});

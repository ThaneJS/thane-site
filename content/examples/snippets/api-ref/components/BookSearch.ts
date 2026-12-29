import { defineComponent, html, ref } from 'thane';

export const BookSearch = defineComponent(() => {
  const field = ref<HTMLInputElement>();

  return html`
    <label for="book">Find a book</label>
    <input id="book" ${field} type="search" />
    <p><button class="quiet" @click=${field.el.focus()}>Go to the search field</button></p>
  `;
});

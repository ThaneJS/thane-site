import { action, defineComponent, html, ref, repeat, signal, when } from 'thane';
import { saveItem } from '../services/Api.js';

export const ShoppingList = defineComponent(() => {
  const items = signal(['Oats']);
  const draft = signal('');
  const field = ref<HTMLInputElement>();

  const add = action(async (name: string) => {
    await saveItem(name);
    items([...items(), name]);
    draft('');
  });
  const submit = async () => {
    if (await add(draft().trim())) field.el.focus();
  };

  return html`
    <form @submit.prevent=${submit}>
      <p>
        <label for="item">Item</label>
        <input id="item" ${field} bind:value=${draft} />
      </p>
      <button disabled=${add.pending() || !draft().trim()}>Add</button>
    </form>
    ${when(add.error(), (error) => html`<p role="alert">Not added: ${error.message}</p>`)}
    <ul>
      ${repeat(items(), (item) => html`<li>${item}</li>`)}
    </ul>
  `;
});

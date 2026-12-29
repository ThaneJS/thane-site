import { defineComponent, html, repeat, signal } from 'thane';

export const GuestBook = defineComponent(() => {
  const draft = signal('<img src="x" onerror="alert(1)">');
  const entries = signal(['Lovely <b>scones</b>!']);

  const sign = () => {
    entries([...entries(), draft()]);
    draft('');
  };

  return html`
    <form @submit.prevent=${sign}>
      <label for="entry">Your message</label>
      <input id="entry" bind:value=${draft} />
      <button>Sign</button>
    </form>
    <ul>
      ${repeat(entries(), (entry) => html`<li>${entry}</li>`)}
    </ul>
  `;
});

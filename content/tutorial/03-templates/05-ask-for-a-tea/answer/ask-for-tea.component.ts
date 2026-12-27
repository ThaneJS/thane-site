import { defineComponent, html, signal } from 'thane';

export const AskForTea = defineComponent(() => {
  const wish = signal('');
  const asked = signal('');
  const ask = () => {
    asked(wish().trim());
    wish('');
  };
  return html`
    <form @submit.prevent=${ask}>
      <label for="wish">Which tea do you miss here?</label>
      <input id="wish" bind:value=${wish} />
      <button disabled=${wish().trim() === ''}>Ask for it</button>
    </form>
    <p role="status">${asked() === '' ? '' : `Thank you. Our buyer will look for ${asked()}.`}</p>
  `;
});

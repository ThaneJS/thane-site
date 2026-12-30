import { defineComponent, html } from 'thane';

export const AskForTea = defineComponent(
  () => html`
    <form>
      <label for="wish">Which tea do you miss here?</label>
      <input id="wish" />
      <button>Ask for it</button>
    </form>
    <p role="status"></p>
  `,
);

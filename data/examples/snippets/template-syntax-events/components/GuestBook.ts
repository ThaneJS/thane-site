import { defineComponent, html, signal } from 'thane';

export const GuestBook = defineComponent(() => {
  const draft = signal('');
  const guests = signal(['Ada Lovelace']);
  const sign = () => {
    const name = draft().trim();
    if (name) guests([...guests(), name]);
    draft('');
  };

  return html`
    <form @submit.prevent=${sign}>
      <label for="guest">Your name</label>
      <input id="guest" bind:value=${draft} @keydown.esc=${draft('')} />
      <button>Sign</button>
    </form>
    <p>Signed by ${guests().join(', ')}.</p>
    <button class="quiet" @click.once=${guests([...guests(), 'the host'])}>Sign as the host</button>
  `;
});

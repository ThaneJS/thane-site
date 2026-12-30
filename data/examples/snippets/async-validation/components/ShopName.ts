import { action, computed, css, defineComponent, html, ref, signal, when } from 'thane';
import { isFree, openShop } from '../services/Api.js';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const problemOf = (name: string): string => {
  if (name.length < 3) return 'Use three characters or more.';
  return /^[a-z0-9-]+$/.test(name) ? '' : 'Use small letters, digits and hyphens.';
};

export const ShopName = defineComponent(() => {
  const input = ref<HTMLInputElement>();
  const name = signal('');
  const opened = signal('');

  const answer = computed(async (signal) => {
    const wanted = name();
    if (problemOf(wanted)) return problemOf(wanted);
    await pause(300);
    return (await isFree(wanted, signal)) ? '' : `${wanted} is taken.`;
  });
  const hint = () => {
    if (name() === '') return 'It becomes the address of your shop.';
    if (answer.loading()) return 'Checking…';
    if (answer.error()) return 'We could not check the name. You can still try it.';
    return answer() || `${name()} is free.`;
  };

  const open = action(async () => {
    const wanted = name();
    // Without an answer the server decides, as it checks again
    if (await answer.load().catch(() => '')) return input.el.focus();
    await openShop(wanted);
    opened(wanted);
  });

  return {
    template: html`
      <form @submit.prevent=${open()}>
        <label for="shop">Name of the shop</label>
        <input
          id="shop"
          autocomplete="off"
          aria-describedby="shop-hint"
          aria-invalid=${name() !== '' && !answer.loading() && Boolean(answer())}
          ${input}
          bind:value=${name}
        />
        <button>${open.pending() ? 'Opening…' : 'Open it'}</button>
      </form>
      <p id="shop-hint" role="status">${opened() && opened() === name() ? `${opened()} is open.` : hint()}</p>
      ${when(open.error(), (error) => html`<p role="alert">Not opened: ${error.message}.</p>`)}
    `,
    styles: css`
      form {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      [aria-invalid='true'] {
        border-color: var(--bad);
      }
    `,
  };
});

import { computed, defineComponent, html, signal, when } from 'thane';

class SoldOut extends Error {}

const loadPrice = async (tea: string, signal: AbortSignal): Promise<{ tea: string; pounds: number }> => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  signal.throwIfAborted();
  if (tea === 'Gyokuro') throw new SoldOut('Gyokuro is sold out until May.');
  if (tea === 'Matcha') throw new Error('The price list did not answer.');
  return { tea, pounds: 4 };
};

export const TeaPrice = defineComponent(() => {
  const tea = signal('Sencha');
  const price = computed(async (signal) => loadPrice(tea(), signal));

  return html`
    <label for="tea">Tea</label>
    <select id="tea" bind:value=${tea}>
      <option>Sencha</option>
      <option>Gyokuro</option>
      <option>Matcha</option>
    </select>
    ${when(price, (found) => html`<p>${found.tea}: £${found.pounds} for 100 g</p>`, {
      loading: html`<p>Asking for the price</p>`,
      failed: html`
        <div>
          <p role="alert">${price.error()?.message}</p>
          ${when(
            price.error() instanceof SoldOut,
            html`<button @click=${tea('Sencha')}>Show Sencha</button>`,
            html`<button @click=${price.reload()}>Ask again</button>`,
          )}
        </div>
      `,
    })}
  `;
});

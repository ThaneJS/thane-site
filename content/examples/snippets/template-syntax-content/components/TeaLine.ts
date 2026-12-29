import { defineComponent, html, signal } from 'thane';

const PriceTag = defineComponent<{ pence: number }>(({ props }) => html`<b>£${(props.pence / 100).toFixed(2)}</b>`);

export const TeaLine = defineComponent(() => {
  const name = signal('Sencha');
  const grams = signal(100);
  const origin = signal<string | undefined>('Shizuoka');
  const advice = html`<p><small>Keep it dry, and out of the light.</small></p>`;

  return html`
    <h3>${name()}, ${grams()} g</h3>
    <p
      >From ${origin() ?? 'an unknown garden'}. ${grams() > 100 ? 'Family bag' : 'Small bag'},
      ${PriceTag({ pence: grams() * 8 })}</p
    >
    <button @click=${grams(grams() + 50)}>Add 50 g</button>
    <button class="quiet" @click=${origin(undefined)}>Forget the origin</button>
    ${advice}
  `;
});

import { defineComponent, html, signal } from 'thane';

export const PriceTag = defineComponent(() => {
  const runs = { setup: 0, name: 0, price: 0 };
  runs.setup += 1;

  const tea = signal('Assam');
  const pounds = signal(4);
  const nameText = () => `${tea()} (this text ran ${++runs.name}×)`;
  const priceText = () => `£${pounds()} (this text ran ${++runs.price}×)`;

  return html`
    <h3>${nameText()}</h3>
    <p>${priceText()}</p>
    <p><small>The setup ran ${runs.setup}×.</small></p>
    <button @click=${pounds(pounds() + 1)}>Raise the price</button>
    <button class="quiet" @click=${tea(tea() === 'Assam' ? 'Ceylon' : 'Assam')}>Change the tea</button>
  `;
});

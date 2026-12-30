import { defineComponent, html, signal, when, type Signal } from 'thane';

type LineProps = {
  name: string;
  amount: Signal<number>;
  onRemove: () => void;
};

const Line = defineComponent<LineProps>(({ props }) => {
  const addOne = () => props.amount(props.amount() + 1);

  return html`
    <p>${props.amount()} × ${props.name}</p>
    <button @click=${addOne}>One more</button> <button class="quiet" @click=${props.onRemove}>Remove</button>
  `;
});

export const Order = defineComponent(() => {
  const loaves = signal(1);
  const wanted = signal(true);

  return html`
    ${when(
      wanted(),
      Line({ name: 'Sourdough', amount: loaves, onRemove: () => wanted(false) }),
      html`<button @click=${wanted(true)}>Put the sourdough back</button>`,
    )}
    <p>To pay: £${(wanted() ? loaves() * 4.2 : 0).toFixed(2)}</p>
  `;
});

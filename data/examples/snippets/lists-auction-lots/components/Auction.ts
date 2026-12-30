import { defineComponent, html, repeat, signal, type Signal } from 'thane';

type Lot = { id: number; name: string; bid: number };

const lots: Signal<Lot>[] = [
  signal({ id: 1, name: 'Ship in a bottle', bid: 40 }),
  signal({ id: 2, name: 'Brass telescope', bid: 120 }),
  signal({ id: 3, name: 'Tide clock', bid: 65 }),
];

export const Auction = defineComponent(
  () => html`
    <ul>
      ${repeat(
        lots,
        (lot) => html`
          <li
            >${lot().name}, £${lot().bid}
            <button @click=${lot({ ...lot(), bid: lot().bid + 5 })}>Bid £5 more</button></li
          >
        `,
        { key: (lot) => lot().id },
      )}
    </ul>
  `,
);

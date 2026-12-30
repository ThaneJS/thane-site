import { defineComponent, html, repeat, signal } from 'thane';

type Parcel = { id: number; to: string; street: string };

export const Parcels = defineComponent(() => {
  const parcels = signal<Parcel[]>([
    { id: 41, to: 'M. Okafor', street: '12 Mill Lane' },
    { id: 42, to: 'S. Lindqvist', street: '3 Harbour Row' },
    { id: 43, to: 'P. Moreau', street: '88 Chapel Street' },
  ]);

  const without = (parcel: Parcel) => parcels().filter((one) => one.id !== parcel.id);

  return html`
    <ol>
      ${repeat(
        parcels(),
        (parcel) => html`
          <li>
            <p>${parcel.to}, ${parcel.street}</p>
            <p>
              <button @click=${parcels(without(parcel))}>Delivered</button>
              or <button class="quiet" @click=${parcels([...without(parcel), parcel])}>Try again last</button>
            </p>
          </li>
        `,
        { key: 'id', empty: html`<li>The van is empty.</li>` },
      )}
    </ol>
  `;
});

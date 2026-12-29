import { defineComponent, html, repeat, signal, when } from 'thane';

type Train = { number: string; to: string; platform: number };

const trains: Train[] = [
  { number: 'IC 512', to: 'Hamburg', platform: 7 },
  { number: 'RE 7', to: 'Kiel', platform: 2 },
];

export const TrainDetails = defineComponent(() => {
  const chosen = signal<Train | null>(null);

  return html`
    <ul>
      ${repeat(
        trains,
        (train) => html`<li><button class="quiet" @click=${chosen(train)}>${train.number}</button></li>`,
        { key: 'number' },
      )}
    </ul>
    ${when(
      chosen(),
      (train) => html`
        <p>
          ${train.number} to ${train.to}, platform ${train.platform} <button @click=${chosen(null)}>Close</button>
        </p>
      `,
      html`<p>Choose a train.</p>`,
    )}
  `;
});

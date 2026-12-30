import { defineComponent, html, signal, when, type Fragment, type ReadonlySignal } from 'thane';

type FareProps = {
  name: string;
  euros: number;
  seat: 'window' | 'aisle';
  passengers: ReadonlySignal<number>;
  note?: Fragment;
  onBook: (name: string) => void;
};

const Fare = defineComponent<FareProps>(
  ({ props }) => html`
    <h3>${props.name}</h3>
    <p>${props.passengers()} × €${props.euros}, at the ${props.seat}. ${props.note}</p>
    <button @click=${props.onBook(props.name)}>Book for €${props.passengers() * props.euros}</button>
  `,
);

export const Fares = defineComponent(() => {
  const passengers = signal(2);
  const booked = signal('');

  return html`
    <label for="passengers">Passengers</label>
    <input
      id="passengers"
      type="range"
      min="1"
      max="6"
      value=${passengers()}
      @input=${(e) => passengers(e.currentTarget.valueAsNumber)}
    />
    ${Fare({ name: 'Saver', euros: 19, seat: 'aisle', passengers, onBook: (name) => booked(name) })}
    ${Fare({ name: 'Flex', euros: 34, seat: 'window', passengers, note: html`<b>Refundable</b>`, onBook: (name) => booked(name) })}
    ${when(booked(), html`<p role="status">Booked: ${booked()}</p>`)}
  `;
});

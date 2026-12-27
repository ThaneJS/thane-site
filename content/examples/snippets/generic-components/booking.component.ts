import { computed, defineComponent, html, signal } from 'thane';
import { Picker } from './picker.component.js';

type Room = { name: string; seats: number };
type Slot = { from: number; hours: number };

const rooms: Room[] = [
  { name: 'Harbour', seats: 6 },
  { name: 'Garden', seats: 12 },
];
const slots: Slot[] = [
  { from: 9, hours: 1 },
  { from: 11, hours: 2 },
  { from: 15, hours: 1 },
];

export const Booking = defineComponent(() => {
  const room = signal<Room | undefined>(rooms[0]);
  const slot = signal<Slot | undefined>(undefined);
  const summary = computed(() => {
    const [where, when] = [room(), slot()];
    return where && when
      ? `${where.name}, ${where.seats} seats, at ${when.from}:00 for ${when.hours} h`
      : 'Choose a room and a time.';
  });

  return html`
    ${Picker({
      legend: 'Room',
      items: rooms,
      id: (item) => item.name,
      label: (item) => `${item.name} (${item.seats})`,
      chosen: room(),
      onPick: (item) => room(item),
    })}
    ${Picker({
      legend: 'Time',
      items: slots,
      id: (item) => String(item.from),
      label: (item) => `${item.from}:00`,
      chosen: slot(),
      onPick: (item) => slot(item),
    })}
    <p role="status">${summary()}</p>
  `;
});

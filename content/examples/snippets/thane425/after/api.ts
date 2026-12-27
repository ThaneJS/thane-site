export interface Booking {
  table: number;
  name: string;
}

let booking: Booking = { table: 4, name: 'Duarte' };
const moment = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 800));

/** Both answer like a server would, after a moment. A name without letters is refused */
export const loadBooking = async (): Promise<Booking> => {
  await moment();
  return booking;
};
export const saveName = async (name: string): Promise<void> => {
  await moment();
  if (!/\p{L}/u.test(name)) throw new Error('A booking needs a name');
  booking = { ...booking, name };
};

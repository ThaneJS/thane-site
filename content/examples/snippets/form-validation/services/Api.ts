export type Booking = { name: string; email: string; guests: number };

/** Answers like a server would, after a moment. It has the last word: there is no table for more than eight */
export const saveBooking = (booking: Booking): Promise<void> =>
  new Promise((resolve, reject) => {
    setTimeout(() => (booking.guests > 8 ? reject(new Error('Our largest table is for eight')) : resolve()), 600);
  });

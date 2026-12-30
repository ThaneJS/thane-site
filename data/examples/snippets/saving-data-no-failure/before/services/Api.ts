export const cancelBooking = async (id: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  throw new Error(`Booking ${id} starts today, so it cannot be cancelled here.`);
};

import { signal } from 'thane';

/** What the steps fill in together. Each booking form makes one */
export const createStay = () => ({
  room: signal('harbour'),
  nights: signal('2'),
  name: signal(''),
  email: signal(''),
});
export type Stay = ReturnType<typeof createStay>;

/** Stands in for the request that books the room */
export const bookStay = async (stay: Record<keyof Stay, string>): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return `${stay.room.slice(0, 3).toUpperCase()}-4718`;
};

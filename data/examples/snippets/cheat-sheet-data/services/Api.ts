export type Chore = { id: number; title: string; done: boolean };

let saved: Chore[] = [
  { id: 1, title: 'Water the plants', done: true },
  { id: 2, title: 'Order the coal', done: false },
  { id: 3, title: 'Mend the gate (this one fails)', done: false },
];
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const loadChores = async (signal: AbortSignal): Promise<Chore[]> => {
  await wait(500);
  signal.throwIfAborted();
  return saved;
};

export const saveChore = async (id: number, done: boolean): Promise<void> => {
  await wait(500);
  if (id === 3) throw new Error('the gate is beyond mending');
  saved = saved.map((one) => (one.id === id ? { ...one, done } : one));
};

import { action } from 'thane';

type Bed = { name: string; dug: string };
const beds = new Map<string, Bed>();

export const bedNamed = (name: string): Bed | undefined => beds.get(name);

/** Stands in for a request that saves the bed: it takes a moment, and refuses a bed without a name */
export const addBed = action(async (name: string) => {
  await new Promise((answered) => setTimeout(answered, 500));
  if (!name.trim()) throw new Error('A bed needs a name');
  beds.set(name, { name, dug: 'today' });
});

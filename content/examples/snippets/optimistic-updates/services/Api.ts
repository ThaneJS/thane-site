export type Item = { id: number; name: string; packed: boolean };

let items: Item[] = [
  { id: 1, name: 'Kettle', packed: true },
  { id: 2, name: 'Two mugs', packed: false },
  { id: 3, name: 'Tent', packed: false },
];
const later = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The two requests of a small server. It never saves the tent */
export const loadItems = async (): Promise<Item[]> => {
  await later(400);
  return items;
};

export const savePacked = async (id: number, packed: boolean): Promise<void> => {
  await later(900);
  if (id === 3) throw new Error('The tent is still wet');
  items = items.map((item) => (item.id === id ? { ...item, packed } : item));
  console.log(`Saved: ${items.filter((item) => item.packed).length} packed`);
};

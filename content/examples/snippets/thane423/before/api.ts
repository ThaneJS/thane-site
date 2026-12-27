export interface Dish {
  id: number;
  name: string;
}

const dishes: Dish[] = [
  { id: 1, name: 'Leek and potato soup' },
  { id: 2, name: 'Aubergine curry' },
  { id: 3, name: 'Plum crumble' },
];

/** Answers like a server would, after a moment */
export const loadMenu = (): Promise<Dish[]> => new Promise((resolve) => setTimeout(() => resolve(dishes), 600));

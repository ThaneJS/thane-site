export interface Order {
  id: number;
  dish: string;
  table: number;
}

const orders: Order[] = [
  { id: 1, dish: 'Lentil soup', table: 4 },
  { id: 2, dish: 'Mushroom risotto', table: 7 },
];
let calls = 0;

/** Answers like a server would, after a moment. The first call fails, so that there is a failure to see */
export const loadOrders = async (): Promise<Order[]> => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  calls += 1;
  if (calls === 1) throw new Error('The kitchen did not answer');
  return orders;
};

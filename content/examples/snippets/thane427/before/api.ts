export interface Parcel {
  number: string;
  courierId: number;
}

const couriers: Record<number, string> = { 7: 'Marta, on a cargo bike' };
const answer = <T>(value: T): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(value), 600));

/** Both answer like a server would, after a moment */
export const loadParcel = (number: string): Promise<Parcel> => answer({ number, courierId: 7 });
export const loadCourier = (id: number | undefined): Promise<string> => answer(couriers[id ?? 0] ?? 'nobody');

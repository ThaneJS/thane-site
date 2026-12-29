export interface Parcel {
  id: number;
  customer: string;
  packets: number;
}

const PARCELS: Parcel[] = [
  { id: 1, customer: 'Okafor', packets: 3 },
  { id: 2, customer: 'Lindqvist', packets: 1 },
  { id: 3, customer: 'Byrne', packets: 6 },
];

/** Stands in for a server: it answers after a moment, as one would */
export const fetchParcels = (signal?: AbortSignal): Promise<Parcel[]> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(PARCELS), 600);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

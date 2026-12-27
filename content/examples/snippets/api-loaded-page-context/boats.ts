export type Boat = { name: string; seats: number; perDay: number };

const boats: Record<string, Boat> = {
  wren: { name: 'Wren, a rowing boat', seats: 3, perDay: 35 },
  heron: { name: 'Heron, a day sailer', seats: 6, perDay: 90 },
};

/** Answers like a server would, after a moment */
export const loadBoat = (id: string, signal: AbortSignal): Promise<Boat | null> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(boats[id] ?? null), 300);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

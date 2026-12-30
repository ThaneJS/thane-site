type Ship = { name: string; crewId: string };

const ships: Ship[] = [
  { name: 'Nordlys', crewId: 'north' },
  { name: 'Polarlys', crewId: 'south' },
];
const crews: Record<string, string[]> = { north: ['Astrid', 'Jonas'], south: ['Leila', 'Per', 'Tuva'] };

const answer = <T>(value: T, signal: AbortSignal): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(value), 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export const loadShip = (index: number, signal: AbortSignal) => answer(ships[index % 2]!, signal);
export const loadCrew = (id: string, signal: AbortSignal) => answer(crews[id]!, signal);

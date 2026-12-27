export type Check = { id: number; name: string; done: boolean };

let checks: Check[] = [
  { id: 1, name: 'Fire doors', done: false },
  { id: 2, name: 'Ladders', done: true },
  { id: 3, name: 'Crane', done: false },
];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const loadChecks = async (): Promise<Check[]> => {
  await wait(300);
  return checks;
};

export const saveCheck = async (id: number, done: boolean): Promise<void> => {
  await wait(900);
  if (id === 3) throw new Error('The crane needs a second signature');
  checks = checks.map((check) => (check.id === id ? { ...check, done } : check));
};

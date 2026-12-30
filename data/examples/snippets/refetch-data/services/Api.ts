export type Train = { id: string; to: string; at: string; late: number };
export type Board = { at: string; trains: Train[] };

let asked = 0;

/** Answers like a server would, after a moment. Each fourth request fails */
export const loadBoard = (signal: AbortSignal): Promise<Board> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      asked++;
      if (asked % 4 === 0) return reject(new Error('The station did not answer'));
      const trains = [
        { id: 'ic-14', to: 'Utrecht', at: '09:12', late: (asked * 2) % 7 },
        { id: 'sp-88', to: 'Leiden', at: '09:15', late: (asked * 3) % 5 },
        { id: 'ic-20', to: 'Zwolle', at: '09:31', late: 0 },
      ];
      resolve({ at: new Date().toLocaleTimeString('en-GB'), trains });
    }, 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

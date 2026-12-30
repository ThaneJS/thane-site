export type Train = { to: string; stops: string[] };

const trains = new Map<string, Train>([['0915', { to: 'Bristol', stops: ['Reading', 'Swindon', 'Bath', 'Bristol'] }]]);

/** Answers like a server would, after a moment: null for a train that does not run */
export const loadTrain = (id: string, signal: AbortSignal): Promise<Train | null> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (id === '1005') reject(new Error('The timetable did not answer'));
      else resolve(trains.get(id) ?? null);
    }, 700);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

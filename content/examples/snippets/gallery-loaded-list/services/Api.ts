export interface Ferry {
  time: string;
  port: string;
}

const ferries: Ferry[] = [
  { time: '09:15', port: 'Stromness' },
  { time: '13:20', port: 'Lerwick' },
  { time: '17:00', port: 'Stromness' },
];

/** Answers like a server would, after a moment */
export const loadFerries = (storm: boolean, signal: AbortSignal): Promise<Ferry[]> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (storm) reject(new Error('Every sailing is cancelled'));
      else resolve(ferries);
    }, 700);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

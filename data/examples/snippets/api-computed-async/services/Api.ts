export type Train = { time: string; to: string };

const boards: Record<string, Train[]> = {
  Oslo: [
    { time: '09:12', to: 'Bergen' },
    { time: '09:34', to: 'Trondheim' },
  ],
  Bergen: [{ time: '10:05', to: 'Oslo' }],
};

/** Answers like a server would, after a moment */
export const loadDepartures = (station: string, signal: AbortSignal): Promise<Train[]> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const board = boards[station];
      if (board) resolve(board);
      else reject(new Error(`No board for ${station}`));
    }, 600);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

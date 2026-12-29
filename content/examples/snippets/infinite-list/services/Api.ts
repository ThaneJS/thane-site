export type Entry = { id: number; text: string };

const gardens = ['Longview', 'Makaibari', 'Ambootia', 'Castleton', 'Jungpana'];
const SIZE = 12;
let failed = false;

/** Answers like a server would, after a moment. The third page fails the first time */
export const loadEntries = (page: number, signal: AbortSignal): Promise<{ entries: Entry[]; more: boolean }> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (page === 3 && !failed) {
        failed = true;
        return reject(new Error('The log did not answer'));
      }
      const entries = Array.from({ length: SIZE }, (_, index) => {
        const id = (page - 1) * SIZE + index + 1;
        return { id, text: `${gardens[id % gardens.length]}, ${20 + ((id * 7) % 60)} kg` };
      });
      resolve({ entries, more: page < 5 });
    }, 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

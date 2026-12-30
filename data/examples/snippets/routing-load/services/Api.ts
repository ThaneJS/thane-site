export type Concert = { title: string; hall: string };

const concerts: Record<string, Concert> = {
  '1': { title: 'Goldberg Variations', hall: 'Small Hall' },
  '2': { title: 'The Four Seasons', hall: 'Main Hall' },
};

/** Answers after a second. Concert 3 is not there, and concert 4 breaks the server */
export const findConcert = (id: string, signal: AbortSignal): Promise<Concert | null> =>
  new Promise((resolve, reject) => {
    const answer = () =>
      id === '4' ? reject(new Error('The box office answered 500.')) : resolve(concerts[id] ?? null);
    const timer = setTimeout(answer, 1000);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

const NAMES = ['Assam', 'Assam Gold', 'Darjeeling', 'Dimbula', 'Dong Ding', 'Gyokuro', 'Keemun', 'Lapsang', 'Sencha'];

/** Stands in for a server. The shorter the text, the longer it takes */
export const searchTeas = (text: string, signal: AbortSignal): Promise<string[]> =>
  new Promise((resolve, reject) => {
    const wanted = text.trim().toLowerCase();
    const timer = setTimeout(
      () => {
        if (wanted === 'error') reject(new Error('The warehouse is not answering.'));
        else resolve(NAMES.filter((name) => name.toLowerCase().includes(wanted)));
      },
      1600 - Math.min(wanted.length, 5) * 250,
    );
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export type Tea = { id: string; name: string };

const teas: Tea[] = [
  { id: 'assam', name: 'Assam' },
  { id: 'darjeeling', name: 'Darjeeling' },
  { id: 'sencha', name: 'Sencha' },
];

/** Answers like a server would, after a moment, and fails when "down" is typed */
export const searchTeas = (text: string, signal: AbortSignal): Promise<Tea[]> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (text === 'down') reject(new Error('The teas could not be loaded: 503'));
      else resolve(teas.filter((tea) => tea.name.toLowerCase().includes(text.toLowerCase())));
    }, 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

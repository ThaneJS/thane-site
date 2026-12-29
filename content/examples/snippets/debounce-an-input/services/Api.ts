export type Tea = { id: number; name: string };

const names = ['Assam', 'Darjeeling', 'Dragon Well', 'Earl Grey', 'Genmaicha', 'Matcha', 'Oolong', 'Rooibos', 'Sencha'];
const teas = names.map((name, id): Tea => ({ id, name }));

/** Answers like a server would, after a moment */
export const searchTeas = (text: string, signal: AbortSignal): Promise<Tea[]> =>
  new Promise((resolve, reject) => {
    console.log(`Asked for "${text}"`);
    const timer = setTimeout(
      () => resolve(teas.filter((tea) => tea.name.toLowerCase().includes(text.toLowerCase()))),
      400,
    );
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

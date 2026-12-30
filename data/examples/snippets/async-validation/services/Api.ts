const taken = ['sencha', 'assam', 'kettle', 'tea-house'];

/** Answers like a server would, after a moment. For "storm" the line is down */
export const isFree = (name: string, signal: AbortSignal): Promise<boolean> =>
  new Promise((resolve, reject) => {
    console.log(`Is "${name}" free?`);
    const timer = setTimeout(
      () => (name === 'storm' ? reject(new Error('No answer')) : resolve(!taken.includes(name))),
      500,
    );
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

/** The server checks again as it saves: somebody else may have been quicker */
export const openShop = async (name: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (taken.includes(name)) throw new Error(`${name} has been taken in the meantime`);
  taken.push(name);
};

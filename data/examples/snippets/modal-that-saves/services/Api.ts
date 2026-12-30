/** Answers like a server would, after a moment. It refuses a name that is taken */
export const renameList = (name: string): Promise<void> =>
  new Promise((resolve, reject) => {
    setTimeout(
      () =>
        name === 'Winter reading' ? reject(new Error('You already have a list called Winter reading')) : resolve(),
      700,
    );
  });

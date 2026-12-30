/** Answers like a server would, after a moment */
export const saveName = (name: string): Promise<void> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (name === 'Nordlys') reject(new Error('This harbour has a Nordlys already'));
      else resolve();
    }, 700);
  });

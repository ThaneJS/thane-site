let saves = 0;

/** Saves after a moment. The first save fails, as one on a train would */
export const saveNote = (text: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const first = ++saves === 1;
    setTimeout(() => {
      if (first) reject(new Error('No connection.'));
      else if (text.length > 60) reject(new Error('A note has 60 characters at most.'));
      else resolve();
    }, 700);
  });

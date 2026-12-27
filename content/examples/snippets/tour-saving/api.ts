/** Answers like a server would, after a moment */
export const saveOrder = (boxes: number): Promise<void> =>
  new Promise((resolve, reject) => {
    setTimeout(() => (boxes > 5 ? reject(new Error('We have five boxes left.')) : resolve()), 700);
  });

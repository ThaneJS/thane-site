/** Answers like a server would, after a moment */
export const saveItem = (name: string): Promise<void> =>
  new Promise((resolve, reject) => {
    setTimeout(() => (name.length > 20 ? reject(new Error('20 letters at most')) : resolve()), 400);
  });

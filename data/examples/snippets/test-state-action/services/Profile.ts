/** Answers like a server would, after a moment */
export const putName = (name: string): Promise<string> =>
  new Promise((resolve) => setTimeout(() => resolve(name.trim()), 50));

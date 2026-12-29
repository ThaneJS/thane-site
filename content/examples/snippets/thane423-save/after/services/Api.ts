/** Answers like a server would, after a moment, with what it kept */
export const saveLabel = (label: string): Promise<string> =>
  new Promise((resolve) => setTimeout(() => resolve(label.trim()), 500));

/** Answers like a server would, after a moment */
export const sendLike = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 700));

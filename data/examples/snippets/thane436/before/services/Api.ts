/** Answers like a server would, after a moment */
export const fetchRooms = (): Promise<string[]> =>
  new Promise((resolve) => setTimeout(() => resolve(['Maps', 'Instruments', 'Globes']), 600));

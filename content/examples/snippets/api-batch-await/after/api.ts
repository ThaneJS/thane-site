/** Answers like a server would, after a moment */
export const moveToNextTide = (): Promise<{ time: string; metres: number }> =>
  new Promise((resolve) => setTimeout(() => resolve({ time: '16:40', metres: 1.9 }), 500));

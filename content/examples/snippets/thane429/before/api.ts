/** Answers like a sensor would, after a moment */
export const readSensor = (): Promise<number> => new Promise((resolve) => setTimeout(() => resolve(25), 400));

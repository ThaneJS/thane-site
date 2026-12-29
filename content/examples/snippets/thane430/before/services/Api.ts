let claps = 41;
const moment = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 700));

/** Both answer like a server would, after a moment */
export const loadClaps = async (): Promise<number> => {
  await moment();
  return claps;
};
export const sendClap = async (): Promise<void> => {
  await moment();
  claps += 1;
};

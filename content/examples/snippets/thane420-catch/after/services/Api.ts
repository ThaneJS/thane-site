/** Answers like a library whose server is down */
export const loadLoans = async (): Promise<string[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  throw new Error('The library did not answer');
};

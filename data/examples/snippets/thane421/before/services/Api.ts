let calls = 0;

/** Answers like a server would, after a moment, with what it kept. The first call fails, so that there is a failure to see */
export const saveAddress = async (address: string): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  calls += 1;
  if (calls === 1) throw new Error('The server did not answer');
  return address.trim();
};

let calls = 0;

/** Answers like a server would, after a moment. The first call fails, so that there is a failure to see */
export const sendReply = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  calls += 1;
  if (calls === 1) throw new Error('No connection');
};

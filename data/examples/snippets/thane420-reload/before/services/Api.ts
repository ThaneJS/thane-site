let calls = 0;

/** Answers like a server would, after a moment. Every second call fails, so that there is a failure to see */
export const loadNextTrain = async (): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  calls += 1;
  if (calls % 2 === 0) throw new Error('No answer from the station');
  return `10:${40 + calls} to Bristol, platform 4`;
};

/** Stands in for a server that counts votes, and refuses each third one */
let votes = 41;
let asked = 0;

const moment = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 750));

export const fetchVotes = async (): Promise<number> => {
  await moment();
  return votes;
};

export const sendVote = async (): Promise<void> => {
  await moment();
  asked += 1;
  if (asked % 3 === 0) throw new Error('One vote for each customer, please.');
  votes += 1;
};

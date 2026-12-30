import { action, computed } from 'thane';
import { fetchVotes, sendVote } from '../services/Api.js';

export const votes = computed(async () => fetchVotes());

export const vote = action(async () => {
  votes.optimistic((shown) => shown + 1);
  await sendVote();
});

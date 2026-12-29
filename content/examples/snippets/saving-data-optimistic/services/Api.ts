export type Episode = { id: number; title: string; heard: boolean };

let episodes: Episode[] = [
  { id: 1, title: 'The lighthouse keepers', heard: true },
  { id: 2, title: 'A town that moved', heard: false },
  { id: 3, title: 'Salt', heard: false },
];

const later = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 900));

export const loadEpisodes = async (): Promise<Episode[]> => {
  await later();
  return episodes;
};

export const setHeard = async (id: number, heard: boolean): Promise<void> => {
  await later();
  if (id === 3) throw new Error('“Salt” is not available in your country.');
  episodes = episodes.map((one) => (one.id === id ? { ...one, heard } : one));
};

/** Where the requests go. The build puts the value of the variable here, or `undefined` */
const api = import.meta.env.THANE_API_URL ?? '/api';

export const loadTeas = async (signal: AbortSignal): Promise<{ id: string; name: string }[]> => {
  const response = await fetch(`${api}/teas`, { signal });
  if (!response.ok) throw new Error(`The teas could not be loaded: ${response.status}`);
  return (await response.json()) as { id: string; name: string }[];
};

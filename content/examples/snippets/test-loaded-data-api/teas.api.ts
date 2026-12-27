export type Tea = { id: string; name: string };

export const searchTeas = async (text: string, signal: AbortSignal): Promise<Tea[]> => {
  const response = await fetch(`/api/teas?q=${encodeURIComponent(text)}`, { signal });
  if (!response.ok) throw new Error(`The teas could not be loaded: ${response.status}`);
  return (await response.json()) as Tea[];
};

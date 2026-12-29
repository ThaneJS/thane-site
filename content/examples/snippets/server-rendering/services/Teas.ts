export type Tea = { id: string; name: string; summary: string };

// <script type="application/json" id="tea-data">, which the server adds to the page of a tea
let given = JSON.parse(document.getElementById('tea-data')?.textContent ?? 'null') as Tea | null;

export const loadTea = async (id: string, signal: AbortSignal): Promise<Tea | null> => {
  const first = given;
  given = null; // used once: a later visit asks for what is true then
  if (first?.id === id) return first;

  const answer = await fetch(`/api/teas/${encodeURIComponent(id)}`, { signal });
  if (answer.status === 404) return null;
  if (!answer.ok) throw new Error(`The teas did not answer (${answer.status})`);
  return answer.json();
};

import { definePage, html } from 'thane';

/** The cellar takes two seconds, and stops looking when nobody waits any more */
const fetchMap = (year: string, signal: AbortSignal): Promise<{ scale: string }> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve({ scale: `An inch to the mile, drawn in ${year}` }), 2000);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export const MapPage = definePage(
  '/maps/:year',
  ({ params }, signal) => fetchMap(params.year, signal),
  ({ data, route }) => html`
    <h1>The map of ${route.params.year}</h1>
    <p>${data.scale}. <a href="/">Back to the desk</a></p>
  `,
);

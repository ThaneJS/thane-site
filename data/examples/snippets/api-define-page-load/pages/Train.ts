import { definePage, html, repeat } from 'thane';
import { loadTrain } from '../services/Trains.js';

export const TrainPage = definePage(
  '/trains/:id',
  ({ params }, signal) => loadTrain(params.id, signal),
  ({ data, route }) => html`
    <h1>Train ${route.params.id} to ${data.to}</h1>
    <ol>
      ${repeat(data.stops, (stop) => html`<li>${stop}</li>`, { key: (stop) => stop })}
    </ol>
    <p><a href="/">Departures</a></p>
  `,
);

export const NoTrain = definePage(
  'notFound',
  ({ route }) => html`<p>Nothing runs at ${route.path} today. <a href="/">Departures</a></p>`,
);

export const Failed = definePage(
  'error',
  ({ route }) => html`
    <p role="alert">${route.error instanceof Error ? route.error.message : 'Something failed'}</p>
    <p><a href="/">Departures</a></p>
  `,
);

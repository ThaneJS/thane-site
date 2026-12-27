import { definePage, html } from 'thane';
import { setMeta, type AppRouteMeta } from 'thane/router';

type Talk = { name: string; about: string; speaker: string };
const talks: Record<string, Talk> = {
  eels: { name: 'Eels', about: 'Where they go, and how we know.', speaker: 'Dr Maes' },
  bells: { name: 'Bells', about: 'Tuning a peal of eight.', speaker: 'Joan Hart' },
};

/** The head of every page about a talk. `speaker` is a field of this app's */
const headOf = (talk: Talk, page = ''): AppRouteMeta => ({
  title: page ? `${talk.name}: ${page}` : talk.name,
  description: talk.about,
  speaker: talk.speaker,
});

export const TalkPage = definePage(
  '/talks/:id',
  ({ params }) => talks[params.id],
  ({ data, route }) => {
    setMeta(headOf(data));

    return html`
      <h1>${data.name}</h1>
      <p>${data.about} <a href="/talks/${route.params.id}/slides">Slides</a></p>
    `;
  },
);

export const SlidesPage = definePage(
  '/talks/:id/slides',
  ({ params }) => talks[params.id],
  ({ data, route }) => {
    setMeta(headOf(data, 'the slides'));

    return html`
      <h1>${data.name}, the slides</h1>
      <p>From ${data.speaker}. <a href="/talks/${route.params.id}">The talk</a></p>
    `;
  },
);

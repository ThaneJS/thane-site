import { defineComponent, html, repeat } from 'thane';

const trains = ['7:42 Simon’s Town', '7:58 Bellville', '8:10 Stellenbosch'];

export const TimetablePage = defineComponent(
  () => html`
    <h1>Timetable</h1>
    <ul
      >${repeat(trains, (train) => html`<li>${train}</li>`)}</ul
    >
  `,
);

import { defineComponent, html } from 'thane';

export const Timetable = defineComponent(
  () => html`
    <h1>Departures</h1>
    <ul>
      <li>10:42 Bristol</li>
      <li>10:51 Cardiff</li>
    </ul>
  `,
);

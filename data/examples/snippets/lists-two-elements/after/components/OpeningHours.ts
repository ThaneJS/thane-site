import { defineComponent, html, repeat } from 'thane';

const hours = [
  { days: 'Monday to Friday', open: '9 to 6' },
  { days: 'Saturday', open: '10 to 4' },
];

export const OpeningHours = defineComponent(
  () =>
    html`<dl
      >${repeat(hours, (one) => html`<div><dt>${one.days}</dt><dd>${one.open}</dd></div>`, { key: 'days' })}</dl
    >`,
);

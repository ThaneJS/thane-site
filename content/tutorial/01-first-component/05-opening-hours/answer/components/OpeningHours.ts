import { defineComponent, html } from 'thane';

export const opens = 10;
export const closes = 18;

export const OpeningHours = defineComponent(
  () => html`
    <section>
      <h2>Opening hours</h2>
      <p>From ${opens}:00 to ${closes}:00, which is ${closes - opens} hours a day.</p>
    </section>
  `,
);

import { defineComponent, html } from 'thane';

export const Message = defineComponent<{ title: string }>(
  ({ props }) => html`
    <section>
      <h2>${props.title}</h2>
    </section>
  `,
);

import { defineComponent, html, type Fragment } from 'thane';

export const Message = defineComponent<{ title: string; body: Fragment }>(
  ({ props }) => html`
    <section>
      <h2>${props.title}</h2>
      ${props.body}
    </section>
  `,
);

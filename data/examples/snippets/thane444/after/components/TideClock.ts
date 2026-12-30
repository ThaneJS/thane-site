import { defineComponent, html } from 'thane';

export const TideClock = defineComponent<{ port: string; hour: number }>(
  ({ props }) => html`<p>High water at ${props.port}: about ${props.hour}:00</p>`,
);

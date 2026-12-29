import { defineComponent, html } from 'thane';

const Badge = defineComponent<{ text: string }>(({ props }) => html`<strong>${props.text}</strong>`);

export const Page = defineComponent(() => html`<p>Darjeeling ${Badge({ text: 'New' })}</p>`);

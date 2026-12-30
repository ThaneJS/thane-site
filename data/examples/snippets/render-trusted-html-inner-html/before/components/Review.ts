import { defineComponent, html } from 'thane';

const Review = defineComponent<{ text: string }>(({ props }) => html`<p innerHTML=${props.text}></p>`);

export const Reviews = defineComponent(() => html`${Review({ text: 'Good tea, 5 < 6 stars & a biscuit' })}`);

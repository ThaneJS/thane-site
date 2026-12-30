import { defineComponent, html } from 'thane';

const release = import.meta.env.THANE_RELEASE ?? 'a local build';
const api = import.meta.env.THANE_API_URL ?? 'http://localhost:8080';

export const About = defineComponent(
  () => html`
    <h3>About this app</h3>
    <p>Release: ${release}</p>
    <p>Data comes from <code>${api}</code></p>
  `,
);

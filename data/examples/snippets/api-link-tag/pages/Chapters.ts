import { defineComponent, html } from 'thane';

export const ChapterOne = defineComponent(
  () => html`<h1>The key</h1><p>It fitted no lock in the house. <a href="/two">Chapter two</a></p>`,
);
export const ChapterTwo = defineComponent(
  () => html`<h1>The door</h1><p>It was in the garden. <a href="/">Chapter one</a></p>`,
);
export const NotFound = defineComponent(() => html`<p>That chapter is not written.</p>`);

import { defineComponent, html } from 'thane';

export const Shell = defineComponent(() => html`<router-outlet></router-outlet>`);
export const Essay = defineComponent(() => html`<h1>On walking slowly</h1>`);
export const NotFound = defineComponent(() => html`<p>There is no essay here.</p>`);

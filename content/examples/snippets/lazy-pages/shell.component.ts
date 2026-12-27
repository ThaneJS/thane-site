import { css, defineComponent, html } from 'thane';
import { FetchedScripts } from './fetched-scripts.component.js';

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Main"><a href="/">Home</a> <a href="/timetable">Timetable</a> <a href="/fares">Fares</a></nav>
    <main><router-outlet></router-outlet></main>
    ${FetchedScripts()}
  `,
  styles: css`
    main {
      min-height: 130px;
      margin-top: 12px;
    }
  `,
}));

export const HomePage = defineComponent(() => html`<h1>Harbour station</h1><p>Open one of the two pages.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);

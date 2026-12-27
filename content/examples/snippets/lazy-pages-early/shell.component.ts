import { css, defineComponent, html } from 'thane';
import { FetchedScripts } from './fetched-scripts.component.js';

/** The same `import()` as in the route table, so the browser fetches the script once */
const fetchTimetable = () => void import('./pages/timetable.page.js');
const fetchFares = () => void import('./pages/fares.page.js');

export const Shell = defineComponent(() => ({
  template: html`
    <nav aria-label="Main">
      <a href="/">Home</a>
      <a href="/timetable" @pointerenter=${fetchTimetable} @focus=${fetchTimetable}>Timetable</a>
      <a href="/fares" @pointerenter=${fetchFares} @focus=${fetchFares}>Fares</a>
    </nav>
    <main><router-outlet></router-outlet></main>
    ${FetchedScripts()}
  `,
  styles: css`
    nav {
      display: flex;
      gap: 16px;
    }
    main {
      min-height: 130px;
      margin-top: 12px;
    }
  `,
}));

export const HomePage = defineComponent(() => html`<h1>Harbour station</h1><p>Point at one of the two links.</p>`);
export const NotFound = defineComponent(() => html`<p>There is no page here.</p>`);

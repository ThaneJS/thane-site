import { defineComponent, html, mount } from 'thane';
import { HeadView } from './components/HeadView.js';
import routes from './routes.js';

const Shell = defineComponent(
  () => html`<router-outlet></router-outlet>${HeadView({ match: 'meta[property]:not([property="og:title"])' })}`,
);

mount(Shell, { routes });

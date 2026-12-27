import { defineComponent, html, mount } from 'thane';
import { HeadView } from './head-view.component.js';
import routes from './routes.js';

const Shell = defineComponent(
  () => html`<router-outlet></router-outlet>${HeadView({ match: 'meta[name=theme-color]' })}`,
);

mount(Shell, { routes });

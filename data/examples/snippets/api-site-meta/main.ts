import { defineComponent, html, mount } from 'thane';
import { HeadView } from './components/HeadView.js';
import routes from './routes.js';

const Shell = defineComponent(
  () => html`
    <router-outlet></router-outlet>
    ${HeadView({ match: 'title, meta[name=description], meta[name="twitter:site"], link[rel=canonical]' })}
  `,
);

mount(Shell, { routes });

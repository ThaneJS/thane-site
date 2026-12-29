import { defineComponent, html, mount } from 'thane';
import { HeadView } from './components/HeadView.js';
import routes from './routes.js';

const Shell = defineComponent(
  () => html`
    <router-outlet></router-outlet>
    ${HeadView({ match: 'meta[property^="og:image"], meta[name^="twitter:image"], meta[name="twitter:card"]' })}
  `,
);

mount(Shell, { routes });

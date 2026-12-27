import { mount } from 'thane';
import { markActiveLinks } from 'thane/router';
import { Cottage } from './cottage.component.js';
import routes from './routes.js';

markActiveLinks();
mount(Cottage, { routes, scrollRestoration: { resetOnNavigate: false } });

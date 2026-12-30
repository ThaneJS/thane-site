import { mount } from 'thane';
import { markActiveLinks } from 'thane/router';
import { Cottage } from './components/Cottage.js';
import routes from './routes.js';

markActiveLinks();
mount(Cottage, { routes, scrollRestoration: { resetOnNavigate: false } });

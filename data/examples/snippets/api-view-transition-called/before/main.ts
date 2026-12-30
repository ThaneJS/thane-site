import { mount } from 'thane';
import { viewTransition } from 'thane/router';
import routes from './routes.js';

mount(routes, { transition: viewTransition() });

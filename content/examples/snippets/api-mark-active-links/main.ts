import { mount } from 'thane';
import { markActiveLinks } from 'thane/router';
import { Festival } from './festival.component.js';
import routes from './routes.js';

markActiveLinks();
mount(Festival, { routes });

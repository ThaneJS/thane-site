import { mount } from 'thane';
import { markActiveLinks } from 'thane/router';
import { Festival } from './components/Festival.js';
import routes from './routes.js';

markActiveLinks();
mount(Festival, { routes });

import { mount } from 'thane';
import { markActiveLinks } from 'thane/router';
import routes from './routes.js';
import { Shell } from './components/Shell.js';

markActiveLinks();
mount(Shell, { routes });

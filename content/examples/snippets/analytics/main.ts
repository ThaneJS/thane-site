import { mount } from 'thane';
import { countVisits } from './analytics.store.js';
import routes from './routes.js';
import { Shell } from './shell.component.js';

countVisits();
mount(Shell, { routes });

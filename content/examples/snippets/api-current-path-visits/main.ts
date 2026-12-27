import { effect, mount } from 'thane';
import { currentPath } from 'thane/router';
import { Radio } from './radio.component.js';
import routes from './routes.js';
import { countView } from './views.store.js';

effect(() => countView(currentPath()));
mount(Radio, { routes });

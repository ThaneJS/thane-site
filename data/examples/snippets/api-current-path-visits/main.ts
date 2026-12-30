import { effect, mount } from 'thane';
import { currentPath } from 'thane/router';
import { Radio } from './components/Radio.js';
import routes from './routes.js';
import { countView } from './stores/Views.js';

effect(() => countView(currentPath()));
mount(Radio, { routes });

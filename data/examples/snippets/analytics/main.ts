import { mount } from 'thane';
import { countVisits } from './stores/Analytics.js';
import routes from './routes.js';
import { Shell } from './components/Shell.js';

countVisits();
mount(Shell, { routes });

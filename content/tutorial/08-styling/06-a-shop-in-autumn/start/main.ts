import { mount, registerGlobalStyles } from 'thane';
import { markActiveLinks } from 'thane/router';
import routes from './routes.js';
import { Shell } from './components/Shell.js';
import theme from './theme.css';

registerGlobalStyles(theme);
markActiveLinks();
mount(Shell, { routes });

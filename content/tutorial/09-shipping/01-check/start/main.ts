import { mount, registerGlobalStyles } from 'thane';
import { markActiveLinks } from 'thane/router';
import routes from './routes.js';
import { Shell } from './shell.component.js';
import theme from './theme.css';

registerGlobalStyles(theme);
markActiveLinks();
mount(Shell, { routes });

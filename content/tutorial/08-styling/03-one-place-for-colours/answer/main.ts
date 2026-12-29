import { mount, registerGlobalStyles } from 'thane';
import routes from './routes.js';
import { Shell } from './components/Shell.js';
import theme from './theme.css';

registerGlobalStyles(theme);
mount(Shell, { routes });

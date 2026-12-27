import { mount, registerGlobalStyles } from 'thane';
import { markActiveLinks } from 'thane/router';
import routes from './app/routes.js';
import { Shell } from './app/ui/shell.component.js';
import styles from './styles.css';

registerGlobalStyles(styles);
markActiveLinks();
mount(Shell, { routes });

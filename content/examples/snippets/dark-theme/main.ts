import { mount, registerGlobalStyles } from 'thane';
import { Settings } from './settings.component.js';
import theme from './theme.css';

registerGlobalStyles(theme);
mount(Settings);

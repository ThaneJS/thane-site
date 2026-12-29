import { mount, registerGlobalStyles } from 'thane';
import { Settings } from './components/Settings.js';
import theme from './theme.css';

registerGlobalStyles(theme);
mount(Settings);

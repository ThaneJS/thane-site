import { mount, registerGlobalStyles } from 'thane';
import { page, tokens } from './global-styles.js';
import { MenuBoard } from './menu-board.component.js';

registerGlobalStyles(tokens, page);
mount(MenuBoard);

import { mount, registerGlobalStyles } from 'thane';
import { page, tokens } from './services/GlobalStyles.js';
import { MenuBoard } from './components/MenuBoard.js';

registerGlobalStyles(tokens, page);
mount(MenuBoard);

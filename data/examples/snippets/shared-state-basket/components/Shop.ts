import { defineComponent, html } from 'thane';
import { Menu } from './Menu.js';
import { Summary } from './Summary.js';

export const Shop = defineComponent(() => html`${Menu()} ${Summary()}`);

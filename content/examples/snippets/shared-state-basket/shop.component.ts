import { defineComponent, html } from 'thane';
import { Menu } from './menu.component.js';
import { Summary } from './summary.component.js';

export const Shop = defineComponent(() => html`${Menu()} ${Summary()}`);

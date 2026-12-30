import { css, mount, registerGlobalStyles } from 'thane';
import { App } from './app/components/App.js';

registerGlobalStyles(css`
  :root {
    --accent: light-dark(#0a1ef5, #7c9bff);
    color-scheme: light dark;
  }
  body {
    margin: 0;
    font: 16px/1.5 system-ui;
  }
`);

mount(App);

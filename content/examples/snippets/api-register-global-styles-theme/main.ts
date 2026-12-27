import { css, mount, registerGlobalStyles } from 'thane';
import { ReadingLamp } from './reading-lamp.component.js';

registerGlobalStyles(css`
  :root {
    --paper: #fbf6ea;
    --text: #2a2620;
  }
  :root[data-theme='night'] {
    --paper: #191613;
    --text: #d8c9ae;
  }
  body {
    min-height: 100vh;
    background: var(--paper);
    color: var(--text);
    transition: background 0.3s;
  }
`);
mount(ReadingLamp);

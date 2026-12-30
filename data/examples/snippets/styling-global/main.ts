import { css, mount, registerGlobalStyles } from 'thane';
import { Letter } from './components/Letter.js';

const tokens = css`
  :root {
    --paper: light-dark(#fdf6e3, #22201a);
    --margin: 24px;
  }
`;
const base = css`
  body {
    background: var(--paper);
    font-family: Georgia, serif;
  }
`;

registerGlobalStyles(tokens, base);
mount(Letter);

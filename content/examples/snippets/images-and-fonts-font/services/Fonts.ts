import { css, registerGlobalStyles } from 'thane';

registerGlobalStyles(css`
  @font-face {
    font-family: 'Archivo';
    src: url('/fonts/archivo.woff2') format('woff2');
    font-weight: 400 700;
    font-display: swap;
  }
  body {
    font-family: 'Archivo', system-ui, sans-serif;
  }
`);

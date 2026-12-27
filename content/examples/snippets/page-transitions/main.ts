import { css, mount, registerGlobalStyles } from 'thane';
import { viewTransition } from 'thane/router';
import routes from './routes.js';

registerGlobalStyles(css`
  ::view-transition-group(*) {
    animation-duration: 250ms;
  }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*),
    ::view-transition-old(*),
    ::view-transition-new(*) {
      animation: none !important;
    }
  }
`);

mount(routes, { transition: viewTransition });

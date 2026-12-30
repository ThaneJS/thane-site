import { css, mount, registerGlobalStyles } from 'thane';
import { Departures } from './components/Departures.js';

registerGlobalStyles(css`
  ::view-transition-group(*) {
    animation-duration: 220ms;
  }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*),
    ::view-transition-old(*),
    ::view-transition-new(*) {
      animation: none !important;
    }
  }
`);

mount(Departures);

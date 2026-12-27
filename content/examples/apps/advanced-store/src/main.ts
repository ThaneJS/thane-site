import { mount, registerGlobalStyles } from 'thane';
import { markActiveLinks, viewTransition } from 'thane/router';
import routes from './app/routes.js';
import { Shell } from './app/ui/shell.component.js';
import base from './styles/base.css';
import tokens from './styles/tokens.css';

// covers: Theming: the document's own stylesheets [registerGlobalStyles]
registerGlobalStyles(tokens, base);
// covers: Accessibility: the link to the current page says so [markActiveLinks]
markActiveLinks();
// Scroll restoration is on unless it is switched off: a new page starts at its top, and "back" returns to where the
// visitor was in the list
// covers: Routing: transitions between routes, and scroll restoration [mount, viewTransition]
mount(Shell, { routes, transition: viewTransition });

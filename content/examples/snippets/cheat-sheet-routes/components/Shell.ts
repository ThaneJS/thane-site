import { css, defineComponent, html } from 'thane';
import { href, navigateBack } from 'thane/router';

export const Shell = defineComponent(() => ({
  template: html`
    <nav>
      <a href="/">By time</a> <a href=${href('/', { sort: 'town' })}>By town</a>
      <button class="quiet" @click=${navigateBack}>Back</button>
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    router-outlet {
      display: block;
      margin-top: 16px;
    }
  `,
}));

export const NotFound = defineComponent(() => html`<p>No train goes there.</p>`);

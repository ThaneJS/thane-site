import { css, defineComponent, html } from 'thane';

export const Cottage = defineComponent(() => ({
  template: html`
    <h1>Ferry Cottage</h1>
    <div class="photo" role="img" aria-label="A white cottage beside a slipway"></div>
    <nav aria-label="About the cottage">
      <a href="/">Rooms</a>
      <a href="/prices">Prices</a>
      <a href="/dogs">Dogs</a>
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    .photo {
      height: 150px;
      border-radius: 6px;
      background: linear-gradient(#9cc7e8 55%, #6f8f5a 55%);
    }
    nav {
      display: flex;
      gap: 16px;
      padding: 12px 0;
    }
    a[aria-current='page'] {
      color: inherit;
      font-weight: 700;
    }
    router-outlet {
      display: block;
      min-height: 260px;
    }
  `,
}));

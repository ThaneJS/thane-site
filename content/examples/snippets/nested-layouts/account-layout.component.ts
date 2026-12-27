import { css, defineComponent, html, type Fragment } from 'thane';

export const AccountLayout = defineComponent<{ heading: string; content: Fragment }>(({ props }) => ({
  template: html`
    <nav aria-label="Account">
      <a href="/account">Profile</a>
      <a href="/account/orders">Orders</a>
      <a href="/account/addresses">Addresses</a>
    </nav>
    <section>
      <h1>${props.heading}</h1>
      ${props.content}
    </section>
  `,
  styles: css`
    :host {
      display: grid;
      grid-template-columns: 9rem 1fr;
      gap: 24px;
    }
    nav {
      display: grid;
      gap: 8px;
      align-content: start;
      padding-right: 16px;
      border-right: 1px solid var(--line);
    }
    a[aria-current='page'] {
      color: var(--ink);
      font-weight: 700;
      text-decoration: none;
    }
  `,
}));

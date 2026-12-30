import { css, defineComponent, html } from 'thane';

export const MenuBoard = defineComponent(() => ({
  template: html`
    <h1>Today</h1>
    <ul>
      <li>Leek and potato soup</li>
      <li class="special">Plum crumble</li>
      <li>Cheese and oatcakes</li>
    </ul>
  `,
  styles: css`
    .special {
      color: var(--special);
      font-style: italic;
    }
  `,
}));

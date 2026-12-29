import { css, defineComponent, html, repeat, type RoutePaths } from 'thane';

type Tile = { to: RoutePaths; label: string };

const tiles: Tile[] = [
  { to: '/swimming', label: 'Swimming' },
  { to: '/courts/3', label: 'Court 3' },
  { to: '/courts/3?day=saturday', label: 'Court 3 on Saturday' },
];

export const Tiles = defineComponent(() => ({
  template: html`
    <nav aria-label="Bookings">
      ${repeat(tiles, (tile) => html`<a href=${tile.to}>${tile.label}</a>`, { key: 'to' })}
    </nav>
    <router-outlet></router-outlet>
  `,
  styles: css`
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 16px;
    }
    nav > a {
      padding: 12px 16px;
      border: 1px solid var(--line);
      border-radius: 6px;
      text-decoration: none;
    }
  `,
}));

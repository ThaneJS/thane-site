import { defineComponent, html, type Fragment } from 'thane';
import styles from './Band.css';

const LOOKS = {
  hero: { band: 'hero', inner: 'hero-inner' },
  stats: { band: 'band stats', inner: 'stat-strip' },
  beside: { band: 'band', inner: 'beside' },
  last: { band: 'band last', inner: '' },
  plain: { band: 'band', inner: '' },
};

/** A part of a page that lays itself out, as wide as the window */
export const Band = defineComponent<{ look?: keyof typeof LOOKS; label?: string; children: Fragment }>(({ props }) => ({
  template: html`
    <section class=${LOOKS[props.look ?? 'plain'].band} aria-label=${props.label}>
      <div class="band-inner ${LOOKS[props.look ?? 'plain'].inner}">${props.children}</div>
    </section>
  `,
  styles,
}));

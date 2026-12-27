import { css, defineComponent, html, when } from 'thane';
import type { Product } from '../models/product.model.js';

/** The product's picture: a silhouette of clay, dipped in its glaze. With `moves` it travels from page to page */
export const ProductArt = defineComponent<{ product: Product; moves?: boolean }>(({ props }) => ({
  template: html`
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label=${props.product.name}
      style="view-transition-name: ${props.moves ? `piece-${props.product.id}` : 'none'}"
    >
      <clipPath id="piece-${props.product.id}"><path d=${props.product.art.body} /></clipPath>
      <ellipse class="shadow" cx="100" cy="169" rx="64" ry="7" />
      <path class="stem" d=${props.product.art.stem} />
      <path class="handle" d=${props.product.art.handle} stroke=${props.product.art.glaze} />
      <g clip-path="url(#piece-${props.product.id})">
        <rect width="200" height="200" fill="#d9c3a9" />
        <path fill=${props.product.art.glaze} d="M0 0H200V${props.product.art.dip}q-25 12-50 2t-50 0t-50 2t-50-4Z" />
        <rect class="shadow" x="124" width="76" height="200" />
      </g>
      ${when(
        props.product.art.rim,
        (rim) =>
          html`<ellipse class="rim" cx="100" cy=${rim.y} rx=${rim.rx} ry=${rim.ry} fill=${props.product.art.glaze} />`,
      )}
    </svg>
  `,
  styles: css`
    :host {
      display: block;
      border-radius: 10px;
      background: var(--tile);
    }
    svg {
      display: block;
      width: 100%;
    }
    .shadow {
      fill: rgb(0 0 0 / 10%);
    }
    .rim {
      filter: brightness(0.72);
    }
    .handle,
    .stem {
      fill: none;
      stroke-width: 11;
      stroke-linecap: round;
    }
    .stem {
      stroke: #5f7d4b;
      stroke-width: 4;
    }
  `,
}));

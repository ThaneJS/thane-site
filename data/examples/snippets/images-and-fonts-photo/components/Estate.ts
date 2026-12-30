import { css, defineComponent, html } from 'thane';

const styles = css`
  img {
    width: 100%;
    height: auto;
  }
`;

export const Estate = defineComponent(() => ({
  template: html`
    <img
      src="/assets/estate-1600.webp"
      srcset="/assets/estate-800.webp 800w, /assets/estate-1600.webp 1600w"
      sizes="(max-width: 60rem) 100vw, 60rem"
      width="1600"
      height="900"
      alt="Rows of tea on a hillside in Assam, with mist in the valley"
      fetchpriority="high"
    />
    <img
      src="/assets/factory.webp"
      width="800"
      height="600"
      alt="Leaves on a drying rack"
      loading="lazy"
      decoding="async"
    />
  `,
  styles,
}));

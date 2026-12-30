import { css, defineComponent, html, repeat, type ReadonlySignal } from 'thane';

type StarRatingProps = { label: string; stars: ReadonlySignal<number>; onPick: (stars: number) => void };

export const StarRating = defineComponent<StarRatingProps>(({ props }) => ({
  template: html`
    <fieldset>
      <legend>${props.label}</legend>
      ${repeat(
        [1, 2, 3, 4, 5],
        (star) => html`<button aria-pressed=${star === props.stars()} @click=${props.onPick(star)}>${star}</button>`,
        { key: (star) => star },
      )}
    </fieldset>
  `,
  styles: css`
    button[aria-pressed='true'] {
      font-weight: 700;
    }
  `,
}));

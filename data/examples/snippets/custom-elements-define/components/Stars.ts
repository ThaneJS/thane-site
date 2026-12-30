import { css, defineComponent, html, repeat, type ReadonlySignal } from 'thane';

type StarsProps = { label: string; stars: ReadonlySignal<number>; onPick: (stars: number) => void };

export const Stars = defineComponent<StarsProps>(({ props }) => ({
  template: html`
    <fieldset>
      <legend>${props.label}, ${props.stars()} of 5</legend>
      ${repeat(
        [1, 2, 3, 4, 5],
        (star) => html`
          <button class:on=${star <= props.stars()} aria-label="${star} stars" @click=${props.onPick(star)}>★</button>
        `,
        { key: (star) => star },
      )}
    </fieldset>
  `,
  styles: css`
    button {
      background: none;
      border: 0;
      color: var(--line);
      font-size: 1.5rem;
      padding: 0 4px;

      &.on {
        color: var(--accent-text);
      }
    }
  `,
}));

import { defineComponent, html, repeat } from 'thane';

interface TipButtonsProps {
  chosen: number;
  onChoose: (percent: number) => void;
}

export const TipButtons = defineComponent<TipButtonsProps>(
  ({ props }) => html`
    <div role="group" aria-label="Tip">
      ${repeat(
        [0, 10, 15],
        (percent) => html`
          <button
            class:quiet=${props.chosen !== percent}
            aria-pressed=${props.chosen === percent ? 'true' : 'false'}
            @click=${props.onChoose(percent)}
          >
            ${percent}%
          </button>
        `,
        { key: (percent) => percent },
      )}
    </div>
  `,
);

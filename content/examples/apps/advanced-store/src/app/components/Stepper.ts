import { css, defineComponent, html } from 'thane';

interface StepperProps {
  /** What is counted, for a visitor who cannot see it */
  name: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

export const Stepper = defineComponent<StepperProps>(({ props }) => ({
  template: html`
    <div role="group" aria-label="Quantity of ${props.name}">
      <button class="quiet" aria-label="One less" @click=${props.onChange(props.value - 1)}>−</button>
      <output>${props.value}</output>
      <button
        class="quiet"
        aria-label="One more"
        disabled=${props.value >= props.max}
        @click=${props.onChange(props.value + 1)}
      >
        +
      </button>
    </div>
  `,
  styles: css`
    div {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    output {
      min-width: 2ch;
      text-align: center;
    }
  `,
}));
